import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { taskName, taskType, scheduledDate, scheduledTime, duration, impact, notifyUsers } = body;

    // Insert maintenance task
    const { data, error } = await supabase
      .from("maintenance_tasks")
      .insert({
        name: taskName,
        task_type: taskType,
        scheduled_date: `${scheduledDate}T${scheduledTime}:00Z`,
        duration,
        impact,
        status: "Scheduled",
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error scheduling maintenance:", error);
      return NextResponse.json({ error: "Failed to schedule maintenance" }, { status: 500 });
    }

    // Send notifications if requested
    if (notifyUsers) {
      // TODO: Implement notification logic
      console.log("Sending maintenance notifications to users");
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Error in schedule maintenance:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
