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

    const { name, description, permissions } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Role name is required" }, { status: 400 });
    }

    // Parse permissions if it's a string
    let permsObj = permissions;
    if (typeof permissions === "string") {
      try {
        permsObj = JSON.parse(permissions);
      } catch {
        return NextResponse.json({ error: "Invalid permissions JSON" }, { status: 400 });
      }
    }

    // Create role
    const role = await pb.collection("roles").create({
      name: name.toLowerCase().replace(/\s+/g, "_"),
      description: description || "",
      permissions: permsObj,
      status: "active",
    });

    return NextResponse.json({
      success: true,
      message: "Role created successfully",
      role,
    });
  } catch (error: any) {
    console.error("Error creating role:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create role" },
      { status: 500 }
    );
  }
}
