import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createServiceClient } from "@/utils/supabase/server";
import { sendMail } from "@/lib/mailer";
import { createAuditLog } from "@/lib/audit-log";

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    const serviceSupabase = createServiceClient();
    const now = new Date().toISOString();

    // Find all access grants that have expired and haven't been revoked
    const { data: expiredGrants, error: fetchError } = await supabase
      .from("emergency_access_grants")
      .select(`
        *,
        emergency_requests!inner(
          id,
          requester_name,
          requester_email,
          account_owner_name,
          status
        )
      `)
      .lt("expires_at", now)
      .is("revoked_at", null);

    if (fetchError) {
      console.error("Error fetching expired grants:", fetchError);
      return NextResponse.json(
        { error: "Failed to fetch expired grants", message: fetchError.message },
        { status: 500 }
      );
    }

    let expiredCount = 0;
    const errors: string[] = [];

    // Process each expired grant
    for (const grant of expiredGrants || []) {
      try {
        // Mark the grant as revoked (expired)
        const { error: revokeError } = await supabase
          .from("emergency_access_grants")
          .update({
            revoked_at: now,
            revoked_reason: "Access grant expired automatically",
            updated_at: now,
          })
          .eq("id", grant.id);

        if (revokeError) {
          throw new Error(`Failed to revoke grant: ${revokeError.message}`);
        }

        // Update the associated emergency request status to "Access Expired"
        const { error: updateRequestError } = await supabase
          .from("emergency_requests")
          .update({
            status: "Access Expired",
            updated_at: now,
          })
          .eq("id", grant.request_id);

        if (updateRequestError) {
          throw new Error(`Failed to update request status: ${updateRequestError.message}`);
        }

        // Send expiration notification to requester
        try {
          const request = grant.emergency_requests as any;
          await sendMail({
            to: request.requester_email,
            subject: "Emergency Access Has Expired",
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
                    .info-box { background-color: white; padding: 20px; border-radius: 4px; margin: 20px 0; border-left: 4px solid #f59e0b; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <h1>Legacy Keeper</h1>
                      <p>Emergency Access Expiration Notice</p>
                    </div>
                    <div class="content">
                      <p>Hello ${request.requester_name},</p>
                      <div class="info-box">
                        <p>Your emergency access to <strong>${request.account_owner_name}'s</strong> account has expired.</p>
                        <p><strong>Expired At:</strong> ${new Date(grant.expires_at).toLocaleString()}</p>
                        <p>The time-limited access granted to you has now ended. You no longer have access to the account.</p>
                      </div>
                      <p>If you need to request additional access, please submit a new emergency access request through our system.</p>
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
          console.error(`Error sending expiration email for grant ${grant.id}:`, emailError);
          // Don't fail the entire process if email fails
        }

        // Create audit log entry using the helper function
        await createAuditLog({
          admin_id: null, // System action
          action: "emergency_access_revoked",
          resource_type: "emergency_access_grant",
          resource_id: grant.id,
          details: {
            request_id: grant.request_id,
            access_level: grant.access_level,
            granted_at: grant.granted_at,
            expires_at: grant.expires_at,
            revoked_reason: "Access grant expired automatically",
            revocation_type: "automatic_expiration",
          },
          ip_address: null,
          user_agent: "system-cron-job",
        });

        expiredCount++;
      } catch (error: any) {
        console.error(`Failed to process expired grant ${grant.id}:`, error);
        errors.push(`Grant ${grant.id}: ${error.message}`);
      }
    }

    return NextResponse.json({
      success: true,
      expiredCount,
      totalExpired: expiredGrants?.length || 0,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error("Error in access expiration cron:", error);
    return NextResponse.json(
      { error: error.message ?? "Failed to expire emergency access grants" },
      { status: 500 }
    );
  }
}
