export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { ScheduleManagerClient } from "@/components/operations/campaigns/schedule-manager-client";

export default async function ScheduleManagerPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <ScheduleManagerClient />;
}
