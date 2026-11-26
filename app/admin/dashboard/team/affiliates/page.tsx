import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { AffiliateProgramClient } from "@/components/dashboard/admin/team/affiliate-program-client";

export const dynamic = "force-dynamic";

export default async function AffiliateProgramPage() {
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

  let affiliates: any[] = [];

  try {
    const result = await pb.collection("affiliates").getList(1, 200, {
      sort: "-created",
      fields: "id,name,email,status,tier,payout_method,total_signups,conversion_rate,commission_earned,created",
    });
    affiliates = result.items;
  } catch {}

  const activeAffiliates = affiliates.filter((a) => (a.status || "").toLowerCase() === "active").length;

  const avgConversionRate =
    affiliates.length > 0
      ? +( affiliates.reduce((s, a) => s + (Number(a.conversion_rate) || 0), 0) / affiliates.length).toFixed(1)
      : 0;

  return (
    <AffiliateProgramClient
      affiliates={affiliates}
      activeAffiliates={activeAffiliates}
      avgConversionRate={avgConversionRate}
    />
  );
}
