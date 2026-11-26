import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { OperationsClient } from "@/components/dashboard/admin/operations/operations-client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function AdminOperationsPage() {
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

  let operationsTeam: any[] = [];
  let operationsTasks: any[] = [];
  let activityLogs: any[] = [];
  let adminRoles: any[] = [];

  try {
    const result = await pb.collection("admin_user_roles").getList(1, 200, {
      filter: 'status = "active"',
      sort: "-assigned_at",
      expand: "user_id,admin_role",
    });
    operationsTeam = result.items;
  } catch {}

  try {
    const result = await pb.collection("operations_tasks").getList(1, 50, {
      sort: "-created_at",
      expand: "assigned_to,assigned_by,related_user_id",
    });
    operationsTasks = result.items;
  } catch {}

  try {
    const result = await pb.collection("operations_activity_log").getList(1, 20, {
      sort: "-created_at",
      expand: "operator",
    });
    activityLogs = result.items;
  } catch {}

  try {
    const result = await pb.collection("admin_roles").getList(1, 200, { sort: "name" });
    adminRoles = result.items;
  } catch {}

  const totalTeamMembers = operationsTeam.length;
  const activeTasks = operationsTasks.filter(t => t.status === 'in_progress').length;
  const pendingTasks = operationsTasks.filter(t => t.status === 'pending').length;
  const completedTasksToday = operationsTasks.filter(t =>
    t.status === 'completed' &&
    new Date(t.completed_at || '').toDateString() === new Date().toDateString()
  ).length;

  const summaryStats = { totalTeamMembers, activeTasks, pendingTasks, completedTasksToday };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Operations Management</h1>
              <p className="text-sm text-gray-500">Manage operations team and tasks</p>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OperationsClient
          operationsTeam={operationsTeam}
          operationsTasks={operationsTasks}
          activityLogs={activityLogs}
          adminRoles={adminRoles}
          summaryStats={summaryStats}
          userRole={adminRole?.expand?.admin_role}
          currentUserId={user.id}
        />
      </main>
    </div>
  );
}
