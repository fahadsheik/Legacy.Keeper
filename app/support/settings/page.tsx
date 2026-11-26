export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { SupportSettingsClient } from "@/components/support/settings/support-settings-client";

export default async function SupportSettingsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <SupportSettingsClient agentName={(user as any).name || "Agent"} agentEmail={user.email} />;
}
