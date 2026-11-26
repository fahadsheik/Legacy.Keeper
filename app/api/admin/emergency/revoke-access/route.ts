import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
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
        { error: "Forbidden", message: "Insufficient permissions to revoke emergency access" },
        { status: 403 }
      );
    }

    const permissions = adminRole.admin_roles.permissions as any;
    const hasEmergencyAccess = 
      permissions.all === true || 
      permissions.emergency?.includes("write");

    if (!hasEmergencyAccess) {
      return NextResponse.json(
        { error: "Forbidden", message: "Insufficient permissions to revoke emergency access" },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { requestId, reason } = body;

    // Validate required fields
    if (!requestId || !reason) {
      return NextResponse.json(
        { error: "Validation failed", message: "requestId and reason are required" },
        { status: 400 }
      );
    }

    // Find the active access grant for this request
    const { data: accessGrant, error: fetchError } = await supabase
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
      .eq("request_id", requestId)
      .is("revoked_at", null)
      .single();

    if (fetchError || !accessGrant) {
      return NextResponse.json(
        { error: "Not found", message: "No active access grant found for this request" },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();

    // Revoke the access grant
    const { data: revokedGrant, error: revokeError } = await supabase
      .from("emergency_access_grants")
      .update({
        revoked_at: now,
        revoked_by: user.id,
        revoked_reason: reason,
        updated_at: now,
      })
      .eq("id", accessGrant.id)
      .select()
      .single();

    if (revokeError) {
      console.error("Error revoking access grant:", revokeError);
      return NextResponse.json(
        { error: "Failed to revoke access grant", message: revokeError.message },
        { status: 500 }
      );
    }

    // Update the associated emergency request status to "Access Expired"
    const { error: updateRequestError } = await supabase
      .from("emergency_requests")
      .update({
        status: "Access Expired",
        updated_at: now,
      })
      .eq("id", requestId);

    if (updateRequestError) {
      console.error("Error updating request status:", updateRequestError);
      // Don't fail the entire operation if this fails
    }

    // TODO: Terminate any active sessions for the revoked access
    // This would require integration with the session management system
    // to identify and invalidate sessions associated with this emergency access grant
    // Implementation depends on how emergency access sessions are tracked

    // Create audit log entry using the helper function
    await createAuditLog({
      admin_id: user.id,
      action: "emergency_access_revoked",
      resource_type: "emergency_access_grant",
      resource_id: accessGrant.id,
      details: {
        request_id: requestId,
        access_level: accessGrant.access_level,
        granted_at: accessGrant.granted_at,
        expires_at: accessGrant.expires_at,
        revoked_reason: reason,
        revocation_type: "manual_revocation",
      },
      ip_address: getIpAddress(request),
      user_agent: getUserAgent(request),
    });

    return NextResponse.json({ 
      success: true, 
      data: revokedGrant,
      message: "Access grant revoked successfully"
    }, { status: 200 });
  } catch (error) {
    console.error("Error in revoke access endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
