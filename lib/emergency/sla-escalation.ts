// SLA Critical Escalation Notifications

import { EmergencyRequest } from '@/types/emergency'
import { createClient } from '@/utils/supabase/server'

/**
 * Sends escalation notifications to senior admins when a request becomes SLA Critical
 * 
 * Requirements: 13.6
 * 
 * @param request - The emergency request that has become SLA Critical
 * @returns Result indicating success or failure
 */
export async function sendSLACriticalEscalation(
  request: EmergencyRequest
): Promise<{ success: boolean; error?: string; notifiedCount?: number }> {
  try {
    const supabase = await createClient()

    // Query admin_user_roles to find senior admins with emergency permissions
    const { data: adminRoles, error: rolesError } = await supabase
      .from('admin_user_roles')
      .select(`
        user_id,
        admin_roles!inner(
          id,
          name,
          permissions
        )
      `)
      .eq('status', 'active')

    if (rolesError) {
      console.error('Error fetching admin roles:', rolesError)
      return { success: false, error: 'Failed to fetch admin roles' }
    }

    if (!adminRoles || adminRoles.length === 0) {
      console.warn('No active admin roles found for SLA escalation')
      return { success: true, notifiedCount: 0 }
    }

    // Filter for admins with emergency permissions
    // Senior admins are those with 'all' permissions or specific 'emergency' permissions
    const seniorAdmins = adminRoles.filter((role: any) => {
      const permissions = role.admin_roles.permissions
      return (
        permissions?.all === true ||
        permissions?.emergency?.includes('read') ||
        permissions?.emergency?.includes('write')
      )
    })

    if (seniorAdmins.length === 0) {
      console.warn('No senior admins with emergency permissions found')
      return { success: true, notifiedCount: 0 }
    }

    // Create escalation notifications for each senior admin
    const notifications = seniorAdmins.map((admin: any) => ({
      user_id: admin.user_id,
      type: 'emergency_sla_critical',
      title: '🚨 SLA CRITICAL: Emergency Access Request',
      message: `Emergency request from ${request.requester_name} for ${request.account_owner_name} is now SLA CRITICAL with less than 15 minutes remaining. Request type: ${request.request_type}. Immediate action required.`,
      priority: 'urgent',
      link: `/admin/dashboard/emergency/requests`,
      metadata: {
        request_id: request.id,
        requester_name: request.requester_name,
        account_owner_name: request.account_owner_name,
        request_type: request.request_type,
        time_remaining_minutes: request.time_remaining_minutes,
        sla_deadline: request.sla_deadline,
      },
      is_read: false,
      created_at: new Date().toISOString(),
    }))

    // Insert notifications
    const { error: notificationError } = await supabase
      .from('internal_notifications')
      .insert(notifications)

    if (notificationError) {
      console.error('Error creating SLA critical notifications:', notificationError)
      return { success: false, error: 'Failed to create notifications' }
    }

    console.log(`SLA critical escalation sent to ${seniorAdmins.length} senior admins for request ${request.id}`)
    return { success: true, notifiedCount: seniorAdmins.length }
  } catch (error) {
    console.error('Error in sendSLACriticalEscalation:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Checks if a request has recently become SLA Critical and needs escalation
 * 
 * @param request - The emergency request to check
 * @param previousTimeRemaining - The previous time remaining value (optional)
 * @returns True if escalation should be sent
 */
export function shouldSendEscalation(
  request: EmergencyRequest,
  previousTimeRemaining?: number
): boolean {
  const currentTimeRemaining = request.time_remaining_minutes
  
  // Request is now SLA Critical (< 15 minutes)
  const isNowCritical = currentTimeRemaining < 15 && currentTimeRemaining >= 0
  
  // If we don't have previous time, send escalation if currently critical
  if (previousTimeRemaining === undefined) {
    return isNowCritical
  }
  
  // Only send escalation if it just became critical (crossed the 15-minute threshold)
  const wasPreviouslyNormal = previousTimeRemaining >= 15
  return isNowCritical && wasPreviouslyNormal
}

/**
 * Batch checks all pending requests and sends escalations for newly critical ones
 * 
 * This function should be called periodically (e.g., every 5 minutes) by a background job
 * 
 * @returns Summary of escalations sent
 */
export async function checkAndEscalateCriticalRequests(): Promise<{
  success: boolean
  escalationsSent: number
  errors: string[]
}> {
  try {
    const supabase = await createClient()

    // Fetch all pending/in-review requests that are SLA Critical
    const { data: requests, error: fetchError } = await supabase
      .from('emergency_requests')
      .select('*')
      .in('status', ['Pending', 'In Review', 'Verified'])
      .lt('time_remaining_minutes', 15)
      .gte('time_remaining_minutes', 0)

    if (fetchError) {
      console.error('Error fetching critical requests:', fetchError)
      return { success: false, escalationsSent: 0, errors: [fetchError.message] }
    }

    if (!requests || requests.length === 0) {
      return { success: true, escalationsSent: 0, errors: [] }
    }

    const errors: string[] = []
    let escalationsSent = 0

    // Send escalation for each critical request
    for (const request of requests) {
      const result = await sendSLACriticalEscalation(request as EmergencyRequest)
      
      if (result.success) {
        escalationsSent += result.notifiedCount || 0
      } else {
        errors.push(`Request ${request.id}: ${result.error}`)
      }
    }

    return {
      success: errors.length === 0,
      escalationsSent,
      errors,
    }
  } catch (error) {
    console.error('Error in checkAndEscalateCriticalRequests:', error)
    return {
      success: false,
      escalationsSent: 0,
      errors: [error instanceof Error ? error.message : 'Unknown error'],
    }
  }
}
