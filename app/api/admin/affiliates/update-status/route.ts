import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const updateStatusSchema = z.object({
  affiliateId: z.string(),
  status: z.enum(["active", "inactive", "suspended", "pending"]),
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
    const { affiliateId, status } = updateStatusSchema.parse(body);

    const affiliate = await pb.collection("affiliates").update(affiliateId, { status });

    // Log the activity
    await pb.collection("operations_activity_log").create({
      operator_id: user.id,
      action: "UPDATE_AFFILIATE_STATUS",
      entity_type: "affiliate",
      entity_id: affiliateId,
      new_values: { status },
      notes: `Changed affiliate status to ${status}`,
    });

    return NextResponse.json({ success: true, message: "Affiliate status updated successfully", affiliate }, { status: 200 });
  } catch (error) {
    console.error("Update affiliate status error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request data", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
