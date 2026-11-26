import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/utils/supabase/server"
import { sendMail } from "@/lib/mailer"

// Priority calculation based on request type
function calculatePriority(requestType: string): 'Urgent' | 'High' | 'Normal' {
  switch (requestType) {
    case 'Death Certificate':
    case 'Accident':
      return 'Urgent'
    case 'Medical Emergency':
      return 'High'
    default:
      return 'Normal'
  }
}

// SLA deadline calculation based on priority
function calculateSLADeadline(priority: string, submittedAt: Date): Date {
  const deadline = new Date(submittedAt)
  
  switch (priority) {
    case 'Urgent':
      deadline.setHours(deadline.getHours() + 2)
      break
    case 'High':
      deadline.setHours(deadline.getHours() + 4)
      break
    case 'Normal':
      deadline.setHours(deadline.getHours() + 8)
      break
  }
  
  return deadline
}

// Validate email format
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate phone format (basic validation)
function isValidPhone(phone: string): boolean {
  // Allow various phone formats
  const phoneRegex = /^[\d\s\-\+\(\)]+$/
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()
    const {
      requester_name,
      requester_email,
      requester_phone,
      requester_relationship,
      account_owner_name,
      account_owner_email,
      request_type,
      reason,
      documents = []
    } = body

    // Validate required fields
    if (!requester_name || !requester_email || !account_owner_name || !request_type) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: {
            message: 'Missing required fields: requester_name, requester_email, account_owner_name, request_type'
          }
        },
        { status: 400 }
      )
    }

    // Validate email formats
    if (!isValidEmail(requester_email)) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: {
            field: 'requester_email',
            message: 'Invalid email format'
          }
        },
        { status: 400 }
      )
    }

    if (account_owner_email && !isValidEmail(account_owner_email)) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: {
            field: 'account_owner_email',
            message: 'Invalid email format'
          }
        },
        { status: 400 }
      )
    }

    // Validate phone format if provided
    if (requester_phone && !isValidPhone(requester_phone)) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: {
            field: 'requester_phone',
            message: 'Invalid phone format'
          }
        },
        { status: 400 }
      )
    }

    // Validate request_type
    const validRequestTypes = ['Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other']
    if (!validRequestTypes.includes(request_type)) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: {
            field: 'request_type',
            message: 'Invalid request type'
          }
        },
        { status: 400 }
      )
    }

    // Use service role client for database operations (bypasses RLS)
    const supabase = createServiceClient()

    // Calculate priority and SLA deadline
    const submittedAt = new Date()
    const priority = calculatePriority(request_type)
    const slaDeadline = calculateSLADeadline(priority, submittedAt)

    // Try to find account owner by email
    let accountOwnerId = null
    if (account_owner_email) {
      const { data: ownerData } = await supabase
        .from('users')
        .select('id')
        .eq('email', account_owner_email)
        .single()
      
      if (ownerData) {
        accountOwnerId = ownerData.id
      }
    }

    // Create emergency request record
    const { data: emergencyRequest, error: insertError } = await supabase
      .from('emergency_requests')
      .insert({
        requester_name,
        requester_email,
        requester_phone: requester_phone || null,
        requester_relationship: requester_relationship || null,
        account_owner_id: accountOwnerId,
        account_owner_name,
        account_owner_email: account_owner_email || null,
        request_type,
        reason: reason || null,
        priority,
        status: 'Pending',
        verification_status: 'Pending',
        submitted_at: submittedAt.toISOString(),
        sla_deadline: slaDeadline.toISOString(),
        documents_provided: documents.length,
        documents_metadata: documents
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error creating emergency request:', insertError)
      return NextResponse.json(
        { error: 'Failed to create emergency request' },
        { status: 500 }
      )
    }

    // Notify admins with emergency permissions
    try {
      const { data: adminRoles } = await supabase
        .from('admin_user_roles')
        .select(`
          user_id,
          admin_roles!inner(permissions)
        `)
        .eq('status', 'active')

      if (adminRoles && adminRoles.length > 0) {
        const adminNotifications = adminRoles
          .filter((role: any) => {
            const permissions = role.admin_roles.permissions
            return permissions.all === true || 
                   (permissions.emergency && permissions.emergency.includes('read'))
          })
          .map((role: any) => ({
            user_id: role.user_id,
            type: 'emergency_request_submitted',
            title: 'New Emergency Access Request',
            message: `${requester_name} has submitted an emergency access request for ${account_owner_name} (${request_type})`,
            priority: priority.toLowerCase(),
            link: `/admin/dashboard/emergency?id=${emergencyRequest.id}`,
            is_read: false,
            created_at: new Date().toISOString()
          }))

        // Note: This assumes an internal_notifications table exists
        // If it doesn't, this will fail silently and we'll log it
        if (adminNotifications.length > 0) {
          const { error: notifError } = await supabase
            .from('internal_notifications')
            .insert(adminNotifications)
          
          if (notifError) {
            console.error('Error creating admin notifications:', notifError)
            // Don't fail the request if notifications fail
          }
        }
      }
    } catch (notifError) {
      console.error('Error notifying admins:', notifError)
      // Don't fail the request if notifications fail
    }

    // Send email to operations team
    try {
      const operationsEmail = process.env.OPERATIONS_TEAM_EMAIL || process.env.SMTP_FROM
      const dashboardLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/dashboard/emergency?id=${emergencyRequest.id}`
      
      await sendMail({
        to: operationsEmail!,
        subject: `[${priority}] New Emergency Access Request - ${request_type}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #dc2626;">New Emergency Access Request</h2>
            
            <div style="background-color: #fee2e2; border-left: 4px solid #dc2626; padding: 16px; margin: 20px 0;">
              <p style="margin: 0; font-weight: bold;">Priority: ${priority}</p>
            </div>
            
            <h3>Request Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Request Type:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${request_type}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Requester:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${requester_name}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Requester Email:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${requester_email}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Account Owner:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${account_owner_name}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Submitted At:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${submittedAt.toLocaleString()}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>SLA Deadline:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${slaDeadline.toLocaleString()}</td>
              </tr>
            </table>
            
            <div style="margin: 30px 0;">
              <a href="${dashboardLink}" style="background-color: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                View Request in Dashboard
              </a>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
              This is an automated notification from Legacy Keeper Emergency Request System.
            </p>
          </div>
        `
      })
    } catch (emailError) {
      console.error('Error sending operations team email:', emailError)
      // Don't fail the request if email fails
    }

    // Return success response
    return NextResponse.json({
      success: true,
      requestId: emergencyRequest.id,
      message: 'Emergency request submitted successfully. Our team will review your request and contact you shortly.'
    })

  } catch (error) {
    console.error('Error in emergency request submission:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
