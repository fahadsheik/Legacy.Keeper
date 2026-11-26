import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  task_type: z.enum(["user_support", "affiliate_review", "content_moderation", "system_maintenance", "compliance_check", "other"]),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  assigned_to: z.string().optional(),
  due_date: z.string().optional(),
  estimated_hours: z.number().positive().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getUserFromCookie();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pb = getPocketBase();

    // Check admin permissions
    let adminRole: Record<string, unknown> | null = null;
    try {
      const results = await pb.collection("admin_user_roles").getFullList({
        filter: `user_id = "${user.id}" && status = "active"`,
      });
      adminRole = results[0] ?? null;
    } catch { /* not found */ }

    if (!adminRole) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = createTaskSchema.parse(body);

    const task = await pb.collection("operations_tasks").create({
      title: validatedData.title,
      description: validatedData.description,
      task_type: validatedData.task_type,
      priority: validatedData.priority,
      assigned_to: validatedData.assigned_to,
      assigned_by: user.id,
      due_date: validatedData.due_date ? new Date(validatedData.due_date).toISOString() : null,
      estimated_hours: validatedData.estimated_hours,
      status: "pending",
    });

    // Log the activity
    await pb.collection("operations_activity_log").create({
      operator_id: user.id,
      action: "CREATE_OPERATIONS_TASK",
      entity_type: "operations_task",
      entity_id: task.id,
      new_values: { title: validatedData.title, task_type: validatedData.task_type, priority: validatedData.priority },
      notes: `Created new operations task: ${validatedData.title}`,
    });

    return NextResponse.json({ success: true, message: "Task created successfully", task }, { status: 201 });
  } catch (error) {
    console.error("Create task error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request data", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
