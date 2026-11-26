import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { FinanceDashboardClient, FinanceStats, RevenueRow } from "@/components/dashboard/admin/finance/finance-dashboard-client";

export const dynamic = "force-dynamic";

export default async function FinanceRevenuePage() {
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

  let revenueRows: RevenueRow[] = [];
  let totalRevenue = 0;
  let totalCommissions = 0;
  let pendingPayouts = 0;
  let activePlans = 0;

  try {
    const txns = await pb.collection("transactions").getList(1, 200, { sort: "-created" });
    revenueRows = txns.items.map((t: any) => ({
      id: t.id,
      user_name: t.user_name || t.expand?.user?.name,
      user_email: t.user_email || t.expand?.user?.email,
      plan: t.plan,
      amount: Number(t.amount) || 0,
      date: t.created ? new Date(t.created).toLocaleDateString("en-IN") : "—",
      status: t.status,
      source: t.source,
    }));
    totalRevenue = revenueRows.filter((r) => r.status === "paid").reduce((s, r) => s + r.amount, 0);
  } catch {}

  try {
    const payouts = await pb.collection("affiliate_payouts").getList(1, 1, { filter: 'status = "pending"', fields: "amount" });
    pendingPayouts = payouts.items.reduce((s: number, p: any) => s + (Number(p.amount) || 0), 0);
    const commissions = await pb.collection("affiliate_payouts").getList(1, 200, { fields: "amount" });
    totalCommissions = commissions.items.reduce((s: number, p: any) => s + (Number(p.amount) || 0), 0);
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
      tab="revenue"
      stats={stats}
      revenueRows={revenueRows}
    />
  );
}
