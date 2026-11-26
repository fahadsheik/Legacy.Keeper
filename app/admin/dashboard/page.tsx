import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, TrendingUp, Briefcase, Activity } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const user = await getUserFromCookie();

  if (!user) {
    redirect("/admin/login");
  }

  const pb = await getAuthenticatedPocketBase();

  let adminRole: any = null;
  try {
    const roles = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: `user_id = "${user.id}" && status = "active"`,
    });
    adminRole = roles.items[0] || null;
  } catch {}

  if (!adminRole) {
    redirect("/admin/login");
  }

  let totalUsers = 0, totalAffiliates = 0, totalOperationsTasks = 0, activeAdmins = 0;
  try {
    totalUsers = (await pb.collection("users").getList(1, 1, { fields: "id" })).totalItems;
    totalAffiliates = (await pb.collection("affiliates").getList(1, 1, { fields: "id" })).totalItems;
    totalOperationsTasks = (await pb.collection("operations_tasks").getList(1, 1, { fields: "id" })).totalItems;
    activeAdmins = (await pb.collection("admin_user_roles").getList(1, 1, { filter: 'status = "active"', fields: "id" })).totalItems;
  } catch {}

  const role = adminRole?.admin_role
  const hasAffiliateAccess = true
  const hasOperationsAccess = true

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back, Super Admin</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card><CardContent className="p-6"><div className="flex items-center gap-4"><div className="p-3 bg-blue-100 rounded-full"><Users className="h-6 w-6 text-blue-600" /></div><div><p className="text-sm font-medium text-gray-500">Total Users</p><p className="text-2xl font-bold">{totalUsers}</p></div></div></CardContent></Card>
          <Card><CardContent className="p-6"><div className="flex items-center gap-4"><div className="p-3 bg-green-100 rounded-full"><TrendingUp className="h-6 w-6 text-green-600" /></div><div><p className="text-sm font-medium text-gray-500">Affiliates</p><p className="text-2xl font-bold">{totalAffiliates}</p></div></div></CardContent></Card>
          <Card><CardContent className="p-6"><div className="flex items-center gap-4"><div className="p-3 bg-purple-100 rounded-full"><Briefcase className="h-6 w-6 text-purple-600" /></div><div><p className="text-sm font-medium text-gray-500">Operations Tasks</p><p className="text-2xl font-bold">{totalOperationsTasks}</p></div></div></CardContent></Card>
          <Card><CardContent className="p-6"><div className="flex items-center gap-4"><div className="p-3 bg-orange-100 rounded-full"><Activity className="h-6 w-6 text-orange-600" /></div><div><p className="text-sm font-medium text-gray-500">Active Admins</p><p className="text-2xl font-bold">{activeAdmins}</p></div></div></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/admin/dashboard/users">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage all platform users</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">View, edit, and manage user accounts and permissions</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/admin/dashboard/access-controls">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Activity className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle>Access Controls</CardTitle>
                    <CardDescription>Manage roles and permissions</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Configure roles, permissions, and access levels</p>
              </CardContent>
            </Card>
          </Link>
          {hasAffiliateAccess && (
            <Link href="/admin/dashboard/affiliates">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader><div className="flex items-center gap-3"><div className="p-2 bg-green-100 rounded-lg"><TrendingUp className="h-5 w-5 text-green-600" /></div><div><CardTitle>Affiliate Management</CardTitle><CardDescription>Manage affiliate partners and commission payouts</CardDescription></div></div></CardHeader>
                <CardContent><p className="text-sm text-gray-600">View affiliates, track referrals, and process commission payments</p></CardContent>
              </Card>
            </Link>
          )}
          {hasOperationsAccess && (
            <Link href="/admin/dashboard/operations">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader><div className="flex items-center gap-3"><div className="p-2 bg-purple-100 rounded-lg"><Briefcase className="h-5 w-5 text-purple-600" /></div><div><CardTitle>Operations Management</CardTitle><CardDescription>Manage operations team and tasks</CardDescription></div></div></CardHeader>
                <CardContent><p className="text-sm text-gray-600">Assign tasks, manage team members, and track activity logs</p></CardContent>
              </Card>
            </Link>
          )}
        </div>
        <Card className="mt-8">
          <CardHeader><CardTitle>Your Permissions</CardTitle><CardDescription>Role: {adminRole?.admin_role}</CardDescription></CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-green-600 font-medium">✓ Full Access (All Permissions)</p>
            </div>
          </CardContent>
        </Card>
    </div>
  );
}
