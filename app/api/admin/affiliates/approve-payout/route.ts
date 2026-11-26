import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const approvePayoutSchema = z.object({
  affiliateId: z.string(),
  amount: z.number().positive(),
  payoutMethod: z.string().min(1),
  notes: z.string().optional(),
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
        expand: "admin_role_id",
      });
      adminRole = results[0] ?? null;
    } catch { /* not found */ }

    if (!adminRole) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const body = await request.json();
    const { affiliateId, amount, payoutMethod, notes } = approvePayoutSchema.parse(body);

    // Get affiliate data
    let affiliate: Record<string, unknown>;
    try {
      affiliate = await pb.collection("affiliates").getOne(affiliateId);
    } catch {
      return NextResponse.json({ error: "Affiliate not found" }, { status: 404 });
    }

    if ((affiliate.pending_commission as number) < amount) {
      return NextResponse.json({ error: "Insufficient pending commission" }, { status: 400 });
    }

    // Create payout record
    const payout = await pb.collection("affiliate_payouts").create({
      affiliate_id: affiliateId,
      amount,
      payout_method: payoutMethod,
      payout_details: {},
      status: "pending",
      processed_by: user.id,
      processed_at: new Date().toISOString(),
      notes,
    });

    // Update affiliate commission balances
    await pb.collection("affiliates").update(affiliateId, {
      pending_commission: (affiliate.pending_commission as number) - amount,
    });

    // Log the activity
    await pb.collection("operations_activity_log").create({
      operator_id: user.id,
      action: "APPROVE_AFFILIATE_PAYOUT",
      entity_type: "affiliate_payout",
      entity_id: payout.id,
      new_values: { amount, payout_method: payoutMethod },
      notes: `Approved payout of ${amount} via ${payoutMethod}`,
    });

    return NextResponse.json({ success: true, message: "Payout approved successfully", payout }, { status: 201 });
  } catch (error) {
    console.error("Approve payout error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request data", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
