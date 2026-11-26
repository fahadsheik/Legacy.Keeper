import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const admin = await getUserFromCookie();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pb = await getAuthenticatedPocketBase();

    // Verify admin role
    const adminRoles = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: `user_id = "${admin.id}" && status = "active"`,
    });

    if (adminRoles.items.length === 0) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // Get the user to impersonate
    const targetUser = await pb.collection("users").getOne(userId);

    // Create an impersonation session
    // Store the admin's original session in a separate cookie
    const response = NextResponse.json({
      success: true,
      message: "Impersonation session created",
      redirectUrl: "/dashboard",
    });

    // Set impersonation cookie
    response.cookies.set("admin_impersonating", JSON.stringify({
      adminId: admin.id,
      targetUserId: userId,
      startedAt: new Date().toISOString(),
    }), {
      path: "/",
      maxAge: 60 * 60, // 1 hour
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return response;
  } catch (error: any) {
    console.error("Error creating impersonation session:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create impersonation session" },
      { status: 500 }
    );
  }
}

// End impersonation
export async function DELETE(req: NextRequest) {
  try {
    const response = NextResponse.json({
      success: true,
      message: "Impersonation session ended",
      redirectUrl: "/admin/dashboard/users",
    });

    // Clear impersonation cookie
    response.cookies.delete("admin_impersonating");

    return response;
  } catch (error: any) {
    console.error("Error ending impersonation session:", error);
    return NextResponse.json(
      { error: error.message || "Failed to end impersonation session" },
      { status: 500 }
    );
  }
}
