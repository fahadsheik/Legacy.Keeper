import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { AccessControlsClient } from "@/components/dashboard/admin/access-controls-client";

export const dynamic = "force-dynamic";

export default async function AccessControlsPage() {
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

  let roles: any[] = [];
  let totalRoles = 0;
  let activeUsers = 0;
  let lastChange = "";

  try {
    const result = await pb.collection("roles").getList(1, 200, {
      sort: "-updated",
      fields: "id,name,description,permissions,status,created,updated",
    });
    roles = result.items;
    totalRoles = result.totalItems;

    // Count active users with roles
    const userRoles = await pb.collection("user_roles").getList(1, 1000, {
      fields: "user_id",
    });
    const uniqueUsers = new Set(userRoles.items.map((ur: any) => ur.user_id));
    activeUsers = uniqueUsers.size;

    // Get last change date
    if (roles.length > 0) {
      lastChange = new Date(roles[0].updated).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  } catch (error) {
    console.error("Error fetching roles:", error);
  }

  return (
    <AccessControlsClient
      roles={roles}
      totalRoles={totalRoles}
      activeUsers={activeUsers}
      lastChange={lastChange}
    />
  );
}
