export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { TrialUsersOpsClient } from "@/components/operations/users/trial-users-ops-client";

export default async function TrialUsersOpsPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <TrialUsersOpsClient />;
}
