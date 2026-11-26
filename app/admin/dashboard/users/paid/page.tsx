import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { PaidSubscribersClient } from "@/components/dashboard/admin/paid-subscribers-client";

export const dynamic = "force-dynamic";

export default async function PaidSubscribersPage() {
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

  let users: any[] = [];

  try {
    // Only users who have completed payment are paid
    const result = await pb.collection("users").getList(1, 500, {
      filter: `plan_type = "paid"`,
      sort: "-created",
      fields: "id,email,name,created,updated,plan_type,status,renewal_date,ltv,payment_method",
    });
    users = result.items;
  } catch {}

  const paidCount = users.length;
  const avgLtv = paidCount > 0
    ? Math.round(users.reduce((sum, u) => sum + (Number(u.ltv) || 0), 0) / paidCount)
    : 0;
  const activeCount = users.filter((u) => u.status !== "inactive" && u.status !== "paused").length;
  const retentionRate = paidCount > 0 ? Math.round((activeCount / paidCount) * 100) : 0;

  return (
    <PaidSubscribersClient
      users={users}
      paidCount={paidCount}
      avgLtv={avgLtv}
      retentionRate={retentionRate}
    />
  );
}
