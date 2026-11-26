export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { TeamMetricsClient } from "@/components/support/reports/team-metrics-client";

export default async function TeamMetricsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <TeamMetricsClient />;
}
