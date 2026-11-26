import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { FinanceDashboardClient, FinanceStats, PricingPlan } from "@/components/dashboard/admin/finance/finance-dashboard-client";

export const dynamic = "force-dynamic";

export default async function FinancePricingPage() {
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

  let pricingPlans: PricingPlan[] = [];
  let totalRevenue = 0;
  let totalCommissions = 0;
  let pendingPayouts = 0;

  try {
    const result = await pb.collection("pricing_plans").getList(1, 100, { sort: "price" });
    pricingPlans = result.items.map((p: any) => ({
      id: p.id,
      name: p.name,
      price: Number(p.price) || 0,
      billing_cycle: p.billing_cycle,
      active_subscribers: p.active_subscribers,
      status: p.status,
    }));
  } catch {}

  try {
    const txns = await pb.collection("transactions").getList(1, 1, { filter: 'status = "paid"', fields: "amount" });
    totalRevenue = txns.items.reduce((s: number, t: any) => s + (Number(t.amount) || 0), 0);
  } catch {}

  try {
    const payouts = await pb.collection("affiliate_payouts").getList(1, 200, { fields: "amount,status" });
    totalCommissions = payouts.items.reduce((s: number, p: any) => s + (Number(p.amount) || 0), 0);
    pendingPayouts = payouts.items.filter((p: any) => p.status === "pending").reduce((s: number, p: any) => s + (Number(p.amount) || 0), 0);
  } catch {}

  const stats: FinanceStats = {
    totalRevenue,
    mrrGrowth: 4,
    churnRate: 5,
    totalCommissions,
    pendingPayouts,
    activePlans: pricingPlans.filter((p) => p.status === "active").length,
  };

  return (
    <FinanceDashboardClient
      tab="pricing"
      stats={stats}
      pricingPlans={pricingPlans}
    />
  );
}
