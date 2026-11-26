"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { sendMail } from "@/lib/mailer"
import { getUserByEmail, createInternalNotification } from "@/app/actions/internal-notifications"

interface NotificationConfig {
  userId: string
  itemTitle: string
  itemType: "document" | "will" | "business plan" | "debt/loan" | "deposit/investment" | "insurance"
  action: "added" | "updated"
  category: "Finance" | "Financial Planning" | "Family"
  dashboardPath: string
}

/**
 * Notify nominees with immediate access when finance or financial planning data is added/updated
 */
export async function notifyNomineesAboutFinanceUpdate(config: NotificationConfig) {
  try {
    const pb = await getAuthenticatedPocketBase()
    
    console.log(`\n========================================`)
    console.log(`[Nominee Notification] Starting notification`)
    console.log(`[Nominee Notification] Item Type: ${config.itemType}`)
    console.log(`[Nominee Notification] Item Title: ${config.itemTitle}`)
    console.log(`[Nominee Notification] Action: ${config.action}`)
    console.log(`[Nominee Notification] Category: ${config.category}`)
    console.log(`[Nominee Notification] User ID: ${config.userId}`)
    console.log(`========================================\n`)
    
    // Get user info
    const user = await pb.collection("users").getOne(config.userId)
    const userName = user.name || user.email || "A user"
    
    console.log(`[Nominee Notification] User Name: ${userName}`)
    
    // Get all accepted nominees for this user with immediate access
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${config.userId}" && status = "accepted" && access_level = "immediate"`,
    })
    
    console.log(`[Nominee Notification] Found ${nominees.length} nominees with immediate access`)
    
    if (nominees.length === 0) {
      console.log(`[Nominee Notification] ❌ No nominees found with immediate access, skipping email`)
      return
    }
    
    // Log all nominees for debugging
    nominees.forEach((nominee, idx) => {
      console.log(`\n[Nominee ${idx + 1}] Name: ${nominee.name}`)
      console.log(`[Nominee ${idx + 1}] Email: ${nominee.email}`)
      console.log(`[Nominee ${idx + 1}] Status: ${nominee.status}`)
      console.log(`[Nominee ${idx + 1}] Access Level: ${nominee.access_level}`)
      console.log(`[Nominee ${idx + 1}] Access Categories (raw):`, nominee.access_categories)
      console.log(`[Nominee ${idx + 1}] Access Categories (type):`, typeof nominee.access_categories)
    })
    
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    const itemUrl = `${appUrl}${config.dashboardPath}`
    
    // Filter nominees who have access to this category
    const eligibleNominees = nominees.filter(nominee => {
      // Parse access_categories if it's a JSON string
      let accessCategories = nominee.access_categories || []
      if (typeof accessCategories === 'string') {
        try {
          accessCategories = JSON.parse(accessCategories)
          console.log(`[Nominee Notification] Parsed categories for ${nominee.name}:`, accessCategories)
        } catch (e) {
          console.log(`[Nominee Notification] Failed to parse categories for ${nominee.name}:`, e)
          accessCategories = []
        }
      }
      
      console.log(`[Nominee Notification] Nominee ${nominee.name} has categories:`, accessCategories)
      console.log(`[Nominee Notification] Looking for category: ${config.category}`)
      
      // Family section is always accessible, Finance and Financial Planning need explicit access
      if (config.category === "Family") {
        console.log(`[Nominee Notification] ✓ ${nominee.name} has access (Family category)`)
        return true
      }
      
      const hasAccess = Array.isArray(accessCategories) && accessCategories.includes(config.category)
      console.log(`[Nominee Notification] ${hasAccess ? '✓' : '❌'} ${nominee.name} ${hasAccess ? 'has' : 'does NOT have'} access to ${config.category}`)
      return hasAccess
    })
    
    console.log(`\n[Nominee Notification] ${eligibleNominees.length} eligible nominees for category ${config.category}`)
    
    if (eligibleNominees.length === 0) {
      console.log(`[Nominee Notification] ❌ No eligible nominees for this category, skipping email`)
      console.log(`[Nominee Notification] TIP: Make sure nominees have "${config.category}" in their access_categories`)
      return
    }
    
    // Detect internal vs external nominees
    console.log(`\n[Nominee Classification] Starting internal/external detection`)
    const nomineeClassifications = []
    
    for (const nominee of eligibleNominees) {
      try {
        console.log(`[Nominee Classification] Checking ${nominee.email}...`)
        const userLookup = await getUserByEmail(nominee.email)
        
        const classification = {
          nominee,
          isInternal: userLookup.exists,
          userId: userLookup.userId,
          user: userLookup.user
        }
        
        nomineeClassifications.push(classification)
        
        if (userLookup.exists) {
          console.log(`[Nominee Classification] ✓ ${nominee.email} is INTERNAL (userId: ${userLookup.userId})`)
        } else {
          console.log(`[Nominee Classification] ✓ ${nominee.email} is EXTERNAL`)
        }
      } catch (error: any) {
        console.error(`[Nominee Classification] ❌ Error checking ${nominee.email}:`, error)
        // On error, treat as external (fallback to email)
        nomineeClassifications.push({
          nominee,
          isInternal: false,
          userId: null,
          user: null
        })
        console.log(`[Nominee Classification] ⚠ ${nominee.email} treated as EXTERNAL (fallback due to error)`)
      }
    }
    
    console.log(`\n[Nominee Classification] Classification complete:`)
    console.log(`[Nominee Classification] Internal nominees: ${nomineeClassifications.filter(c => c.isInternal).length}`)
    console.log(`[Nominee Classification] External nominees: ${nomineeClassifications.filter(c => !c.isInternal).length}`)
    
    // Process notifications for each nominee based on their classification
    console.log(`\n[Nominee Notification] Starting notification delivery`)
    
    let inAppNotificationsSent = 0
    let emailNotificationsSent = 0
    
    for (const classification of nomineeClassifications) {
      const { nominee, isInternal, userId } = classification
      
      try {
        if (isInternal && userId) {
          // Internal nominee - create in-app notification
          console.log(`\n[Nominee Notification] 🔔 Creating in-app notification for ${nominee.email}`)
          
          // Format the title based on item type and action
          const itemTypeFormatted = config.itemType.charAt(0).toUpperCase() + config.itemType.slice(1)
          const actionFormatted = config.action === "added" ? "Added" : "Updated"
          const notificationTitle = `${itemTypeFormatted} ${actionFormatted}`
          
          // Format the message
          const notificationMessage = `${userName} has ${config.action} a ${config.itemType} titled "${config.itemTitle}"`
          
          const result = await createInternalNotification({
            userId,
            title: notificationTitle,
            message: notificationMessage,
            type: "access_granted",
            data: {
              itemType: config.itemType,
              itemTitle: config.itemTitle,
              action: config.action,
              category: config.category,
              viewUrl: config.dashboardPath,
              ownerName: userName,
            },
          })
          
          if (result.success) {
            console.log(`[Nominee Notification] ✅ In-app notification created successfully for ${nominee.email}`)
            inAppNotificationsSent++
          } else {
            console.error(`[Nominee Notification] ❌ Failed to create in-app notification for ${nominee.email}`)
            console.error(`[Nominee Notification] Error:`, result.error)
          }
        } else {
          // External nominee - send email
          console.log(`\n[Nominee Notification] 📧 Sending email to ${nominee.email}`)
          
          await sendMail({
            to: nominee.email,
            subject: `${userName} has ${config.action} a ${config.itemType} on Legacy Keeper`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #0a2642;">${config.itemType.charAt(0).toUpperCase() + config.itemType.slice(1)} ${config.action === "added" ? "Added" : "Updated"}</h2>
                <p>Hi ${nominee.name},</p>
                <p>${userName} has ${config.action} a ${config.itemType} titled "<strong>${config.itemTitle}</strong>" on Legacy Keeper.</p>
                <p>As a nominee with immediate access to the <strong>${config.category}</strong> section, you can now view this information in your dashboard.</p>
                <div style="margin: 30px 0;">
                  <a href="${itemUrl}" style="background-color: #0a2642; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                    View ${config.itemType.charAt(0).toUpperCase() + config.itemType.slice(1)}
                  </a>
                </div>
                <p style="color: #666; font-size: 14px;">
                  This is an automated notification from Legacy Keeper.
                </p>
              </div>
            `,
            text: `Hi ${nominee.name}, ${userName} has ${config.action} a ${config.itemType} titled "${config.itemTitle}" on Legacy Keeper. View it here: ${itemUrl}`,
          })
          
          console.log(`[Nominee Notification] ✅ Email sent successfully to ${nominee.email}`)
          emailNotificationsSent++
        }
      } catch (error: any) {
        console.error(`\n[Nominee Notification] ❌ Failed to notify ${nominee.email}`)
        console.error(`[Nominee Notification] Error details:`, error)
        console.error(`[Nominee Notification] Error message:`, error.message)
        console.error(`[Nominee Notification] Error stack:`, error.stack)
        // Continue with other nominees even if one fails
      }
    }
    
    console.log(`\n[Nominee Notification] Notification delivery summary:`)
    console.log(`[Nominee Notification] In-app notifications sent: ${inAppNotificationsSent}`)
    console.log(`[Nominee Notification] Email notifications sent: ${emailNotificationsSent}`)
    console.log(`[Nominee Notification] Total nominees processed: ${nomineeClassifications.length}`)
    
    console.log(`\n========================================`)
    console.log(`[Nominee Notification] Notification process completed`)
    console.log(`========================================\n`)
  } catch (error: any) {
    console.error("\n[Nominee Notification] ❌ CRITICAL ERROR in notification system")
    console.error("[Nominee Notification] Error:", error)
    console.error("[Nominee Notification] Error message:", error.message)
    console.error("[Nominee Notification] Error stack:", error.stack)
    // Non-fatal error, don't throw
  }
}
