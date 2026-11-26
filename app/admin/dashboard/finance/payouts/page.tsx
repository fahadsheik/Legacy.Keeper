import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { FinanceDashboardClient, FinanceStats, PayoutRow } from "@/components/dashboard/admin/finance/finance-dashboard-client";

export const dynamic = "force-dynamic";

export default async function FinancePayoutsPage() {
  const user = await getUserFromCookie();
  if (!user) redirect("/admin/login");

  const pb = await getAuthenticatedPocketBase();

  let adminRole: any = null;
  try {
    const roles = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: `user_id = "${user.id}" && status = "active"`,
    });
    adminRole = roles.items[0] || null;
  } catch {}
  if (!adminRole) redirect("/admin/login");

  let payoutRows: PayoutRow[] = [];
  let totalRevenue = 0;
  let totalCommissions = 0;
  let pendingPayouts = 0;
  let activePlans = 0;

  try {
    const result = await pb.collection("affiliate_payouts").getList(1, 200, { sort: "-created" });
    payoutRows = result.items.map((p: any) => ({
      id: p.id,
      affiliate_name: p.affiliate_name || p.expand?.affiliate?.name,
      affiliate_email: p.affiliate_email || p.expand?.affiliate?.email,
      amount: Number(p.amount) || 0,
      commission_rate: p.commission_rate,
      status: p.status,
      payout_method: p.payout_method,
      due_date: p.due_date ? new Date(p.due_date).toLocaleDateString("en-IN") : undefined,
    }));
    totalCommissions = payoutRows.reduce((s, r) => s + r.amount, 0);
    pendingPayouts = payoutRows.filter((r) => r.status === "pending").reduce((s, r) => s + r.amount, 0);
  } catch {}

  try {
    const txns = await pb.collection("transactions").getList(1, 1, { filter: 'status = "paid"', fields: "amount" });
    totalRevenue = txns.items.reduce((s: number, t: any) => s + (Number(t.amount) || 0), 0);
  } catch {}

  try {
    const plans = await pb.collection("pricing_plans").getList(1, 1, { filter: 'status = "active"', fields: "id" });
    activePlans = plans.totalItems;
  } catch {}

  const stats: FinanceStats = {
    totalRevenue,
    mrrGrowth: 4,
    churnRate: 5,
    totalCommissions,
    pendingPayouts,
    activePlans,
  };

  return (
    <FinanceDashboardClient
      tab="payouts"
      stats={stats}
      payoutRows={payoutRows}
    />
  );
}
