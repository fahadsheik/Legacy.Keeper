import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { TrialUsersClient } from "@/components/dashboard/admin/trial-users-client";

export const dynamic = "force-dynamic";

export default async function TrialUsersPage() {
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
    // All users are trial users — existing users use created + 14 days as effective trial_expiry
    const result = await pb.collection("users").getList(1, 500, {
      sort: "-created",
      fields: "id,email,name,created,updated,plan_type,status,trial_expiry,conversion_probability,feature_usage,documents_uploaded,nominees_added",
    });
    // Normalise: if no trial_expiry, compute from created date
    users = result.items.map((u: any) => ({
      ...u,
      trial_expiry: u.trial_expiry || (() => {
        const d = new Date(u.created);
        d.setDate(d.getDate() + 14);
        return d.toISOString();
      })(),
    }));
  } catch {}

  const now = new Date();
  const activeTrials = users.filter((u) => {
    if (!u.trial_expiry) return true;
    return new Date(u.trial_expiry) >= now;
  }).length;

  const expiringSoon = users.filter((u) => {
    if (!u.trial_expiry) return false;
    const exp = new Date(u.trial_expiry);
    const diff = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 7;
  }).length;

  const highConv = users.filter((u) => (u.conversion_probability || "").toLowerCase() === "high").length;
  const convRate = users.length > 0 ? Math.round((highConv / users.length) * 100) : 0;

  return (
    <TrialUsersClient
      users={users}
      activeTrials={activeTrials}
      expiringSoon={expiringSoon}
      conversionRate={convRate}
    />
  );
}
