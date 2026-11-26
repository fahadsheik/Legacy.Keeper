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

    const { roleId } = await req.json();

    if (!roleId) {
      return NextResponse.json({ error: "Role ID is required" }, { status: 400 });
    }

    // Update role status
    const role = await pb.collection("roles").update(roleId, {
      status: "disabled",
    });

    return NextResponse.json({
      success: true,
      message: "Role deactivated successfully",
      role,
    });
  } catch (error: any) {
    console.error("Error deactivating role:", error);
    return NextResponse.json(
      { error: error.message || "Failed to deactivate role" },
      { status: 500 }
    );
  }
}
