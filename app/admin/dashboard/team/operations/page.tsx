import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { OperationsTeamClient } from "@/components/dashboard/admin/team/operations-team-client";

export const dynamic = "force-dynamic";

export default async function OperationsTeamPage() {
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

  let members: any[] = [];

  try {
    const result = await pb.collection("operations_team").getList(1, 200, {
      sort: "-created",
      fields: "id,name,email,role,campaigns_managed,efficiency,task_completion_rate,task_status,campaign_type,created",
    });
    members = result.items;
  } catch {}

  const activeCampaigns = members.reduce((sum, m) => sum + (Number(m.campaigns_managed) || 0), 0);

  const avgEfficiency =
    members.length > 0
      ? Math.round(members.reduce((s, m) => s + (Number(m.efficiency) || 0), 0) / members.length)
      : 0;

  return (
    <OperationsTeamClient
      members={members}
      activeCampaigns={activeCampaigns}
      avgEfficiency={avgEfficiency}
    />
  );
}
