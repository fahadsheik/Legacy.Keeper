export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { OpsSettingsClient } from "@/components/operations/settings/ops-settings-client";

export default async function OpsSettingsPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <OpsSettingsClient />;
}
