import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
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
        { error: "Forbidden", message: "Insufficient permissions to access emergency requests" },
        { status: 403 }
      );
    }

    const permissions = adminRole.admin_roles.permissions as any;
    const hasEmergencyAccess = 
      permissions.all === true || 
      permissions.emergency?.includes("read") ||
      permissions.emergency?.includes("write");

    if (!hasEmergencyAccess) {
      return NextResponse.json(
        { error: "Forbidden", message: "Insufficient permissions to access emergency requests" },
        { status: 403 }
      );
    }

    // Parse query parameters for filtering
    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status");
    const priorityFilter = searchParams.get("priority");
    const verificationStatusFilter = searchParams.get("verification_status");

    // Build query
    let query = supabase
      .from("emergency_requests")
      .select("*")
      .order("time_remaining_minutes", { ascending: true });

    // Apply filters if provided
    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }
    if (priorityFilter) {
      query = query.eq("priority", priorityFilter);
    }
    if (verificationStatusFilter) {
      query = query.eq("verification_status", verificationStatusFilter);
    }

    // Fetch emergency requests
    const { data: requests, error: fetchError } = await query;

    if (fetchError) {
      console.error("Error fetching emergency requests:", fetchError);
      return NextResponse.json(
        { error: "Failed to fetch emergency requests" },
        { status: 500 }
      );
    }

    return NextResponse.json({ requests: requests || [] }, { status: 200 });
  } catch (error) {
    console.error("Error in emergency requests endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
