import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { AllUsersClient } from "@/components/dashboard/admin/all-users-client";

export const dynamic = "force-dynamic";

export default async function AllUsersPage() {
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
  let totalUsers = 0;
  let activeUsers = 0;
  let inactiveUsers = 0;

  try {
    const result = await pb.collection("users").getList(1, 200, {
      sort: "-created",
      fields: "id,email,name,created,updated,plan_type,status,referral_source",
    });
    users = result.items;
    totalUsers = result.totalItems;
    activeUsers = users.filter((u) => u.status !== "inactive").length;
    inactiveUsers = users.filter((u) => u.status === "inactive").length;
  } catch {}

  return (
    <AllUsersClient
      users={users}
      totalUsers={totalUsers}
      activeUsers={activeUsers}
      inactiveUsers={inactiveUsers}
    />
  );
}
