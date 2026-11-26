import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const updateTaskStatusSchema = z.object({
  taskId: z.string(),
  status: z.enum(["pending", "in_progress", "completed", "cancelled", "on_hold"]),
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
    const { taskId, status } = updateTaskStatusSchema.parse(body);

    // Get current task data for logging
    let currentTask: Record<string, unknown> | null = null;
    try {
      currentTask = await pb.collection("operations_tasks").getOne(taskId);
    } catch { /* not found */ }

    const updateData: Record<string, unknown> = { status };
    if (status === "completed") {
      updateData.completed_at = new Date().toISOString();
    }

    const task = await pb.collection("operations_tasks").update(taskId, updateData);

    // Log the activity
    await pb.collection("operations_activity_log").create({
      operator_id: user.id,
      action: "UPDATE_TASK_STATUS",
      entity_type: "operations_task",
      entity_id: taskId,
      old_values: { status: currentTask?.status },
      new_values: { status },
      notes: `Changed task status from ${currentTask?.status} to ${status}`,
    });

    // Notify assigned user if different from current user
    if (task.assigned_to && task.assigned_to !== user.id) {
      await pb.collection("notifications").create({
        user_id: task.assigned_to,
        title: "Task Status Updated",
        message: `Task "${task.title}" status changed to ${status}`,
        type: "system",
        data: { task_id: taskId, task_title: task.title, old_status: currentTask?.status, new_status: status, updated_by: user.id },
      });
    }

    return NextResponse.json({ success: true, message: "Task status updated successfully", task }, { status: 200 });
  } catch (error) {
    console.error("Update task status error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request data", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
