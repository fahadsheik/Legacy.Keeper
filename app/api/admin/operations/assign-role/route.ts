import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const assignRoleSchema = z.object({
  email: z.string().email("Valid email is required"),
  admin_role_id: z.string(),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getUserFromCookie();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pb = getPocketBase();

    // Check if user has admin permissions (only Super Admin can assign roles)
    let adminRole: Record<string, unknown> | null = null;
    try {
      const results = await pb.collection("admin_user_roles").getFullList({
        filter: `user_id = "${user.id}" && status = "active"`,
        expand: "admin_role_id",
      });
      adminRole = results[0] ?? null;
    } catch { /* not found */ }

    const expandedRole = adminRole?.expand as Record<string, unknown> | undefined;
    const roleRecord = expandedRole?.admin_role_id as Record<string, unknown> | undefined;
    if (!adminRole || roleRecord?.name !== "Super Admin") {
      return NextResponse.json(
        { error: "Insufficient permissions - only Super Admin can assign roles" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { email, admin_role_id, notes } = assignRoleSchema.parse(body);

    // Find the user by email
    const targetUsers = await pb.collection("users").getFullList({
      filter: `email = "${email}"`,
    });
    if (!targetUsers.length) {
      return NextResponse.json({ error: "User not found with the provided email" }, { status: 404 });
    }
    const targetUser = targetUsers[0];

    // Check if user already has this role
    const existingRoles = await pb.collection("admin_user_roles").getFullList({
      filter: `user_id = "${targetUser.id}" && admin_role_id = "${admin_role_id}"`,
    });
    if (existingRoles.length > 0) {
      return NextResponse.json({ error: "User already has this administrative role" }, { status: 400 });
    }

    // Assign the role
    const roleAssignment = await pb.collection("admin_user_roles").create({
      user_id: targetUser.id,
      admin_role_id,
      assigned_by: user.id,
      assigned_at: new Date().toISOString(),
      status: "active",
      notes,
    });

    // Log the activity
    await pb.collection("operations_activity_log").create({
      operator_id: user.id,
      action: "ASSIGN_ADMIN_ROLE",
      entity_type: "admin_user_role",
      entity_id: roleAssignment.id,
      new_values: { user_email: email, admin_role_id },
      notes: `Assigned administrative role to ${email}`,
    });

    // Create notification for the user
    await pb.collection("notifications").create({
      user_id: targetUser.id,
      title: "Administrative Role Assigned",
      message: "You have been assigned an administrative role.",
      type: "system",
      data: { admin_role_id, assigned_by: user.id },
    });

    return NextResponse.json(
      { success: true, message: "Administrative role assigned successfully", teamMember: roleAssignment },
      { status: 201 }
    );
  } catch (error) {
    console.error("Assign role error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request data", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
