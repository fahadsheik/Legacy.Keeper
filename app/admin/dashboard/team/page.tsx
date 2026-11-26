import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { TeamManagementClient } from "@/components/dashboard/admin/team/team-management-client";

export const dynamic = "force-dynamic";

export default async function TeamManagementPage() {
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

  let supportCount = 0;
  let operationsCount = 0;
  let affiliatesCount = 0;
  let avgResolutionHrs = 3.5;
  let campaignEfficiency = 85;
  let conversionRate = 28;

  try {
    const support = await pb.collection("support_agents").getList(1, 1, { fields: "id" });
    supportCount = support.totalItems;
  } catch {}

  try {
    const ops = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: 'status = "active"', fields: "id",
    });
    operationsCount = ops.totalItems;
  } catch {}

  try {
    const aff = await pb.collection("affiliates").getList(1, 1, {
      filter: 'status = "active"', fields: "id",
    });
    affiliatesCount = aff.totalItems;
  } catch {}

  return (
    <TeamManagementClient
      supportCount={supportCount}
      operationsCount={operationsCount}
      affiliatesCount={affiliatesCount}
      avgResolutionHrs={avgResolutionHrs}
      campaignEfficiency={campaignEfficiency}
      conversionRate={conversionRate}
    />
  );
}
