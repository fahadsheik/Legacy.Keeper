import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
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

    const { searchParams } = new URL(req.url);
    const roleId = searchParams.get("roleId");

    if (!roleId) {
      return NextResponse.json({ error: "Role ID is required" }, { status: 400 });
    }

    // For now, return mock data
    // In production, you would fetch from an audit_logs collection
    const logs = [
      {
        id: "1",
        action: "Role Created",
        user: "Admin User",
        timestamp: new Date().toISOString(),
        details: "Role was created with initial permissions",
      },
      {
        id: "2",
        action: "Permissions Updated",
        user: "Admin User",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        details: "Updated read/write permissions for users module",
      },
    ];

    return NextResponse.json({
      success: true,
      logs,
    });
  } catch (error: any) {
    console.error("Error fetching audit logs:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch audit logs" },
      { status: 500 }
    );
  }
}
