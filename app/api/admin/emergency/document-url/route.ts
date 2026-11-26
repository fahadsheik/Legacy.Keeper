import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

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
        { error: "Forbidden", message: "Insufficient permissions" },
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
        { error: "Forbidden", message: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { requestId, storagePath } = body;

    if (!requestId || !storagePath) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify the request exists and belongs to the emergency system
    const { data: emergencyRequest, error: requestError } = await supabase
      .from("emergency_requests")
      .select("id")
      .eq("id", requestId)
      .single();

    if (requestError || !emergencyRequest) {
      return NextResponse.json(
        { error: "Emergency request not found" },
        { status: 404 }
      );
    }

    // Generate signed URL with 1 hour expiration
    const { data: signedUrlData, error: urlError } = await supabase
      .storage
      .from("emergency-documents")
      .createSignedUrl(storagePath, 3600); // 3600 seconds = 1 hour

    if (urlError || !signedUrlData) {
      console.error("Error generating signed URL:", urlError);
      return NextResponse.json(
        { error: "Failed to generate download URL" },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      signedUrl: signedUrlData.signedUrl,
      expiresIn: 3600
    }, { status: 200 });
  } catch (error) {
    console.error("Error in document URL endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
