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
        { error: "Forbidden", message: "Insufficient permissions to verify emergency requests" },
        { status: 403 }
      );
    }

    const permissions = adminRole.admin_roles.permissions as any;
    const hasEmergencyAccess = 
      permissions.all === true || 
      permissions.emergency?.includes("write");

    if (!hasEmergencyAccess) {
      return NextResponse.json(
        { error: "Forbidden", message: "Insufficient permissions to verify emergency requests" },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { requestId, checks, notes, status } = body;

    // Validate required fields
    if (!requestId || !status) {
      return NextResponse.json(
        { error: "Validation failed", message: "requestId and status are required" },
        { status: 400 }
      );
    }

    // Update emergency request verification fields
    const { data, error } = await supabase
      .from("emergency_requests")
      .update({
        verification_status: status,
        verification_checks: checks || {},
        verification_notes: notes || null,
        verified_by: user.id,
        verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .select()
      .single();

    if (error) {
      console.error("Error updating verification:", error);
      return NextResponse.json(
        { error: "Failed to update verification", message: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Not found", message: "Emergency request not found" },
        { status: 404 }
      );
    }

    // Create audit log entry using the helper function
    await createAuditLog({
      admin_id: user.id,
      action: "emergency_verification",
      resource_type: "emergency_request",
      resource_id: requestId,
      details: { 
        checks: checks || {}, 
        status, 
        notes: notes || null,
        previous_status: data.verification_status
      },
      ip_address: getIpAddress(request),
      user_agent: getUserAgent(request),
    });

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error("Error in verification endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error", message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
