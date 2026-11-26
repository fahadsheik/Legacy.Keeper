import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { AffiliatesClient } from "@/components/dashboard/admin/affiliates/affiliates-client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function AdminAffiliatesPage() {
  const user = await getUserFromCookie();

  if (!user) {
    redirect("/admin/login");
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

  if (!adminRole) {
    redirect("/admin/login");
  }

  // Fetch affiliates data
  let affiliates: any[] = [];
  let recentPayouts: any[] = [];
  try {
    const affiliatesResult = await pb.collection("affiliates").getList(1, 200, {
      sort: "-created_at",
      expand: "user_id,affiliate_referrals",
    });
    affiliates = affiliatesResult.items;
  } catch {}

  try {
    const payoutsResult = await pb.collection("affiliate_payouts").getList(1, 10, {
      sort: "-created_at",
      expand: "affiliate_id",
    });
    recentPayouts = payoutsResult.items;
  } catch {}

  const totalAffiliates = affiliates.length;
  const activeAffiliates = affiliates.filter(a => a.status === 'active').length;
  const totalCommissionPaid = affiliates.reduce((sum, a) => sum + (a.paid_commission || 0), 0);
  const pendingCommission = affiliates.reduce((sum, a) => sum + (a.pending_commission || 0), 0);

  const summaryStats = { totalAffiliates, activeAffiliates, totalCommissionPaid, pendingCommission };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Affiliate Management</h1>
              <p className="text-sm text-gray-500">Manage affiliate partners and commissions</p>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AffiliatesClient
          affiliates={affiliates}
          recentPayouts={recentPayouts}
          summaryStats={summaryStats}
          userRole={adminRole?.expand?.admin_role}
        />
      </main>
    </div>
  );
}
