import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { SupportTeamClient } from "@/components/dashboard/admin/team/support-team-client";

export const dynamic = "force-dynamic";

export default async function SupportTeamPage() {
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

  let agents: any[] = [];

  try {
    const result = await pb.collection("support_agents").getList(1, 200, {
      sort: "-created",
      fields: "id,name,email,availability,role,tickets_resolved,avg_resolution_hrs,csat_score,sla_compliance,created",
    });
    agents = result.items;
  } catch {}

  const avgCsat =
    agents.length > 0
      ? +(agents.reduce((s, a) => s + (Number(a.csat_score) || 0), 0) / agents.length).toFixed(1)
      : 0;

  const slaCompliance =
    agents.length > 0
      ? Math.round(agents.reduce((s, a) => s + (Number(a.sla_compliance) || 0), 0) / agents.length)
      : 0;

  return (
    <SupportTeamClient
      agents={agents}
      avgCsat={avgCsat}
      slaCompliance={slaCompliance}
    />
  );
}
