import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { OperationsClient } from "@/components/dashboard/admin/operations/operations-client";

export const dynamic = 'force-dynamic';

export default async function OperationsPage() {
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

  if (!adminRole || (!adminRole.expand?.admin_role?.permissions?.all && !adminRole.expand?.admin_role?.permissions?.operations)) {
    redirect("/dashboard");
  }

  let operationsTeam: any[] = [];
  let operationsTasks: any[] = [];
  let activityLogs: any[] = [];
  let adminRoles: any[] = [];

  try { operationsTeam = (await pb.collection("admin_user_roles").getList(1, 200, { filter: 'status = "active"', sort: "-assigned_at", expand: "user_id,admin_role" })).items; } catch {}
  try { operationsTasks = (await pb.collection("operations_tasks").getList(1, 50, { sort: "-created_at" })).items; } catch {}
  try { activityLogs = (await pb.collection("operations_activity_log").getList(1, 20, { sort: "-created_at" })).items; } catch {}
  try { adminRoles = (await pb.collection("admin_roles").getList(1, 200, { sort: "name" })).items; } catch {}

  const totalTeamMembers = operationsTeam.length;
  const activeTasks = operationsTasks.filter(t => t.status === 'in_progress').length;
  const pendingTasks = operationsTasks.filter(t => t.status === 'pending').length;
  const completedTasksToday = operationsTasks.filter(t =>
    t.status === 'completed' &&
    new Date(t.completed_at || '').toDateString() === new Date().toDateString()
  ).length;

  const summaryStats = { totalTeamMembers, activeTasks, pendingTasks, completedTasksToday };

  return (
    <OperationsClient
      operationsTeam={operationsTeam}
      operationsTasks={operationsTasks}
      activityLogs={activityLogs}
      adminRoles={adminRoles}
      summaryStats={summaryStats}
      userRole={adminRole.expand?.admin_role}
      currentUserId={user.id}
    />
  );
}