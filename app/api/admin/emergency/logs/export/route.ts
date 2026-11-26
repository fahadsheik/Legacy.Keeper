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
    const { logs } = body;

    // Generate CSV
    const headers = [
      "Log ID",
      "Requestor Name",
      "Requestor Email",
      "Account Owner",
      "Owner Email",
      "Data Accessed",
      "Data Category",
      "Access Type",
      "Verification Method",
      "Approved By",
      "Approved By Email",
      "Access Date",
      "Access Duration (hours)",
      "Session Duration (minutes)",
      "IP Address",
      "Actions Performed",
    ];

    const csvRows = [headers.join(",")];

    logs.forEach((log: any) => {
      const row = [
        log.log_id,
        log.requester_name,
        log.requester_email,
        log.user_name,
        log.user_email,
        `"${log.data_accessed}"`,
        log.data_category,
        log.access_type,
        `"${log.verification_method}"`,
        log.approved_by,
        log.approved_by_email,
        new Date(log.access_date).toISOString(),
        log.access_duration,
        log.session_duration || "",
        log.ip_address || "",
        `"${log.actions_performed?.join("; ") || ""}"`,
      ];
      csvRows.push(row.join(","));
    });

    const csv = csvRows.join("\n");

    // Log export action
    await supabase.from("admin_audit_logs").insert({
      admin_id: user.id,
      action: "export_access_logs",
      resource_type: "emergency_logs",
      details: { count: logs.length },
    });

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="access-logs-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting logs:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
