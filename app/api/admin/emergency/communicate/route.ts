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
        { error: "Forbidden", message: "Insufficient permissions to communicate with requesters" },
        { status: 403 }
      );
    }

    const permissions = adminRole.admin_roles.permissions as any;
    const hasEmergencyAccess = 
      permissions.all === true || 
      permissions.emergency?.includes("write");

    if (!hasEmergencyAccess) {
      return NextResponse.json(
        { error: "Forbidden", message: "Insufficient permissions to communicate with requesters" },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { requestId, method, subject, message, recipient } = body;

    // Validate required fields
    if (!requestId || !method || !message || !recipient) {
      return NextResponse.json(
        { error: "Validation failed", message: "requestId, method, message, and recipient are required" },
        { status: 400 }
      );
    }

    // Validate method
    if (!['email', 'sms', 'phone'].includes(method)) {
      return NextResponse.json(
        { error: "Validation failed", message: "method must be one of: email, sms, phone" },
        { status: 400 }
      );
    }

    // Verify the emergency request exists
    const { data: emergencyRequest, error: requestError } = await supabase
      .from("emergency_requests")
      .select("*")
      .eq("id", requestId)
      .single();

    if (requestError || !emergencyRequest) {
      return NextResponse.json(
        { error: "Not found", message: "Emergency request not found" },
        { status: 404 }
      );
    }

    let communicationResult = null;

    // Handle email communication
    if (method === 'email') {
      try {
        // Send email using the mailer
        await sendMail({
          to: recipient,
          subject: subject || "Legacy Keeper Emergency Request Update",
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
                  .message { background-color: white; padding: 20px; border-radius: 4px; margin: 20px 0; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <h1>Legacy Keeper</h1>
                    <p>Emergency Request Communication</p>
                  </div>
                  <div class="content">
                    <p>Hello,</p>
                    <div class="message">
                      ${message.replace(/\n/g, '<br>')}
                    </div>
                    <p>This message is regarding your emergency access request (ID: ${requestId}).</p>
                    <p>If you have any questions, please reply to this email.</p>
                  </div>
                  <div class="footer">
                    <p>&copy; ${new Date().getFullYear()} Legacy Keeper. All rights reserved.</p>
                  </div>
                </div>
              </body>
            </html>
          `,
        });

        communicationResult = { success: true, method: 'email' };
      } catch (emailError) {
        console.error("Error sending email:", emailError);
        return NextResponse.json(
          { error: "Failed to send email", message: emailError instanceof Error ? emailError.message : "Unknown error" },
          { status: 500 }
        );
      }
    }

    // Handle SMS communication
    if (method === 'sms') {
      // Check if SMS service is configured
      if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
        return NextResponse.json(
          { error: "SMS service not configured", message: "SMS functionality is not available at this time" },
          { status: 503 }
        );
      }

      try {
        // Truncate message if longer than 160 characters
        let smsMessage = message;
        if (message.length > 160) {
          smsMessage = message.substring(0, 157) + "...";
        }

        // Import Twilio dynamically to avoid errors if not installed
        const twilio = await import('twilio');
        const client = twilio.default(
          process.env.TWILIO_ACCOUNT_SID,
          process.env.TWILIO_AUTH_TOKEN
        );

        await client.messages.create({
          body: smsMessage,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: recipient,
        });

        communicationResult = { success: true, method: 'sms', truncated: message.length > 160 };
      } catch (smsError) {
        console.error("Error sending SMS:", smsError);
        return NextResponse.json(
          { error: "Failed to send SMS", message: smsError instanceof Error ? smsError.message : "Unknown error" },
          { status: 500 }
        );
      }
    }

    // Handle phone communication (just log it, no actual call made)
    if (method === 'phone') {
      communicationResult = { success: true, method: 'phone', note: "Phone communication logged" };
    }

    // Log communication in database
    const { data: communication, error: commError } = await supabase
      .from("emergency_communications")
      .insert({
        request_id: requestId,
        sent_by: user.id,
        method,
        subject: subject || null,
        message,
        recipient,
        sent_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (commError) {
      console.error("Error logging communication:", commError);
      return NextResponse.json(
        { error: "Failed to log communication", message: commError.message },
        { status: 500 }
      );
    }

    // Create audit log entry using the helper function
    await createAuditLog({
      admin_id: user.id,
      action: "emergency_communication",
      resource_type: "emergency_request",
      resource_id: requestId,
      details: {
        method,
        subject: subject || null,
        recipient,
        message_length: message.length,
        communication_id: communication.id,
      },
      ip_address: getIpAddress(request),
      user_agent: getUserAgent(request),
    });

    return NextResponse.json({ 
      success: true, 
      data: communication,
      result: communicationResult 
    }, { status: 200 });
  } catch (error) {
    console.error("Error in communication endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
