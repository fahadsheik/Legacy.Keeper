import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { AffiliatesClient } from "@/components/dashboard/admin/affiliates/affiliates-client";

export const dynamic = 'force-dynamic';

export default async function AffiliatesPage() {
  const user = await getUserFromCookie();

  if (!user) {
    redirect("/");
  }

  const pb = await getAuthenticatedPocketBase();

  let adminRole: any = null;
  try {
    const roles = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: `user_id = "${user.id}" && status = "active"`,
      expand: "admin_role",
    });
    adminRole = roles.items[0] || null;
  } catch {}

  if (!adminRole || (!adminRole.expand?.admin_role?.permissions?.all && !adminRole.expand?.admin_role?.permissions?.affiliates)) {
    redirect("/dashboard");
  }

  let affiliates: any[] = [];
  let recentPayouts: any[] = [];
  try {
    const result = await pb.collection("affiliates").getList(1, 200, { sort: "-created_at" });
    affiliates = result.items;
  } catch {}
  try {
    const result = await pb.collection("affiliate_payouts").getList(1, 10, { sort: "-created_at" });
    recentPayouts = result.items;
  } catch {}

  const totalAffiliates = affiliates.length;
  const activeAffiliates = affiliates.filter(a => a.status === 'active').length;
  const totalCommissionPaid = affiliates.reduce((sum, a) => sum + (a.paid_commission || 0), 0);
  const pendingCommission = affiliates.reduce((sum, a) => sum + (a.pending_commission || 0), 0);
  const summaryStats = { totalAffiliates, activeAffiliates, totalCommissionPaid, pendingCommission };

  return (
    <AffiliatesClient
      affiliates={affiliates}
      recentPayouts={recentPayouts}
      summaryStats={summaryStats}
      userRole={adminRole.expand?.admin_role}
    />
  );
}