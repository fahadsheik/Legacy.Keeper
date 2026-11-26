import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { sendMail } from "@/lib/mailer";
import { createAuditLog, getIpAddress, getUserAgent } from "@/lib/audit-log";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Authentication check
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Authorization check - verify admin has emergency permissions
    const { data: adminRole, error: roleError } = await supabase
      .from("admin_user_roles")
      .select(`
        *,
        admin_roles!inner(permissions)
      `)
      .eq("user_id", user.id)
      .eq("status", "active")
      .single();

    if (roleError || !adminRole) {
      return NextResponse.json(
        { error: "Forbidden", message: "Insufficient permissions to approve/reject emergency requests" },
        { status: 403 }
      );
    }

    const permissions = adminRole.admin_roles.permissions as any;
    const hasEmergencyAccess = 
      permissions.all === true || 
      permissions.emergency?.includes("write");

    if (!hasEmergencyAccess) {
      return NextResponse.json(
        { error: "Forbidden", message: "Insufficient permissions to approve/reject emergency requests" },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { requestId, decision, accessDuration, accessLevel, reason, requiresSecondApproval } = body;

    // Validate required fields
    if (!requestId || !decision || !reason) {
      return NextResponse.json(
        { error: "Validation failed", message: "requestId, decision, and reason are required" },
        { status: 400 }
      );
    }

    // Validate decision
    if (!['approve', 'reject'].includes(decision)) {
      return NextResponse.json(
        { error: "Validation failed", message: "decision must be either 'approve' or 'reject'" },
        { status: 400 }
      );
    }

    // Validate approval-specific fields
    if (decision === 'approve') {
      if (!accessDuration || !accessLevel) {
        return NextResponse.json(
          { error: "Validation failed", message: "accessDuration and accessLevel are required for approval" },
          { status: 400 }
        );
      }

      if (!['full', 'limited', 'view'].includes(accessLevel)) {
        return NextResponse.json(
          { error: "Validation failed", message: "accessLevel must be one of: full, limited, view" },
          { status: 400 }
        );
      }
    }

    // Fetch the emergency request
    const { data: emergencyRequest, error: fetchError } = await supabase
      .from("emergency_requests")
      .select("*")
      .eq("id", requestId)
      .single();

    if (fetchError || !emergencyRequest) {
      return NextResponse.json(
        { error: "Not found", message: "Emergency request not found" },
        { status: 404 }
      );
    }

    // Determine the new status based on decision and requiresSecondApproval
    let newStatus: string;
    if (decision === 'approve') {
      newStatus = requiresSecondApproval ? 'Pending Second Approval' : 'Approved';
    } else {
      newStatus = 'Rejected';
    }

    // Update emergency request with decision
    const { data: updatedRequest, error: updateError } = await supabase
      .from("emergency_requests")
      .update({
        decision,
        status: newStatus,
        access_duration_hours: decision === 'approve' ? accessDuration : null,
        access_level: decision === 'approve' ? accessLevel : null,
        decision_reason: reason,
        requires_second_approval: decision === 'approve' ? (requiresSecondApproval || false) : false,
        decided_by: user.id,
        decided_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating emergency request:", updateError);
      return NextResponse.json(
        { error: "Failed to update emergency request", message: updateError.message },
        { status: 500 }
      );
    }

    // Create access grant if approved and no second approval required
    if (decision === 'approve' && !requiresSecondApproval) {
      const grantedAt = new Date();
      const expiresAt = new Date(grantedAt.getTime() + accessDuration * 60 * 60 * 1000);

      const { data: accessGrant, error: grantError } = await supabase
        .from("emergency_access_grants")
        .insert({
          request_id: requestId,
          granted_by: user.id,
          access_level: accessLevel,
          granted_at: grantedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (grantError) {
        console.error("Error creating access grant:", grantError);
        // Rollback the request status update
        await supabase
          .from("emergency_requests")
          .update({
            status: emergencyRequest.status,
            decision: null,
            decided_by: null,
            decided_at: null,
          })
          .eq("id", requestId);

        return NextResponse.json(
          { error: "Failed to create access grant", message: grantError.message },
          { status: 500 }
        );
      }

      // Create audit log for access grant creation
      await createAuditLog({
        admin_id: user.id,
        action: "emergency_access_granted",
        resource_type: "emergency_access_grant",
        resource_id: accessGrant.id,
        details: {
          request_id: requestId,
          access_level: accessLevel,
          granted_at: grantedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
          access_duration_hours: accessDuration,
        },
        ip_address: getIpAddress(request),
        user_agent: getUserAgent(request),
      });
    }

    // Send email notification to requester
    try {
      let emailSubject: string;
      let emailContent: string;

      if (decision === 'approve') {
        if (requiresSecondApproval) {
          emailSubject = "Emergency Access Request - Pending Second Approval";
          emailContent = `
            <p>Your emergency access request has been reviewed and approved by our team.</p>
            <p><strong>Status:</strong> Pending Second Approval</p>
            <p>Your request requires a second approval before access can be granted. We will notify you once the second approval is complete.</p>
            <p><strong>Reason:</strong> ${reason}</p>
          `;
        } else {
          emailSubject = "Emergency Access Request - Approved";
          emailContent = `
            <p>Your emergency access request has been approved.</p>
            <p><strong>Access Level:</strong> ${accessLevel}</p>
            <p><strong>Access Duration:</strong> ${accessDuration} hours</p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p>Your access will expire automatically after the specified duration.</p>
          `;
        }
      } else {
        emailSubject = "Emergency Access Request - Rejected";
        emailContent = `
          <p>We regret to inform you that your emergency access request has been rejected.</p>
          <p><strong>Reason:</strong> ${reason}</p>
          <p>If you believe this decision was made in error or have additional information to provide, please contact our support team.</p>
        `;
      }

      await sendMail({
        to: emergencyRequest.requester_email,
        subject: emailSubject,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 8px; margin-top: 20px; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                .decision-box { background-color: white; padding: 20px; border-radius: 4px; margin: 20px 0; border-left: 4px solid ${decision === 'approve' ? '#10b981' : '#ef4444'}; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>Legacy Keeper</h1>
                  <p>Emergency Access Request Update</p>
                </div>
                <div class="content">
                  <p>Hello ${emergencyRequest.requester_name},</p>
                  <div class="decision-box">
                    ${emailContent}
                  </div>
                  <p><strong>Request ID:</strong> ${requestId}</p>
                  <p><strong>Account Owner:</strong> ${emergencyRequest.account_owner_name}</p>
                  <p>If you have any questions, please contact our support team.</p>
                </div>
                <div class="footer">
                  <p>&copy; ${new Date().getFullYear()} Legacy Keeper. All rights reserved.</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });
    } catch (emailError) {
      console.error("Error sending decision notification email:", emailError);
      // Don't fail the request if email fails, but log the error
    }

    // Create audit log entry using the helper function
    const auditAction = decision === 'approve' ? 'emergency_approve' : 'emergency_reject';
    await createAuditLog({
      admin_id: user.id,
      action: auditAction,
      resource_type: "emergency_request",
      resource_id: requestId,
      details: {
        decision,
        status: newStatus,
        access_duration_hours: decision === 'approve' ? accessDuration : null,
        access_level: decision === 'approve' ? accessLevel : null,
        decision_reason: reason,
        requires_second_approval: decision === 'approve' ? (requiresSecondApproval || false) : false,
        previous_status: emergencyRequest.status,
      },
      ip_address: getIpAddress(request),
      user_agent: getUserAgent(request),
    });

    return NextResponse.json({ success: true, data: updatedRequest }, { status: 200 });
  } catch (error) {
    console.error("Error in approval endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
