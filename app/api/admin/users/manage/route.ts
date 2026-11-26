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

    const { userId, updates } = await req.json();

    if (!userId || !updates) {
      return NextResponse.json(
        { error: "User ID and updates are required" },
        { status: 400 }
      );
    }

    // Update user
    const updatedUser = await pb.collection("users").update(userId, updates);

    return NextResponse.json({
      success: true,
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update user" },
      { status: 500 }
    );
  }
}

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
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // Get user details
    const user = await pb.collection("users").getOne(userId);

    // Get user roles
    const userRoles = await pb.collection("user_roles").getFullList({
      filter: `user_id = "${userId}"`,
      expand: "role_id",
    });

    // Get user's nominees
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${userId}"`,
    });

    // Get user's trustees
    const trustees = await pb.collection("trustees").getFullList({
      filter: `user_id = "${userId}"`,
    });

    return NextResponse.json({
      success: true,
      user,
      roles: userRoles,
      nominees,
      trustees,
    });
  } catch (error: any) {
    console.error("Error fetching user details:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch user details" },
      { status: 500 }
    );
  }
}
