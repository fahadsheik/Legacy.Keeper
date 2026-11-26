export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { CampaignPerformanceClient } from "@/components/operations/reports/campaign-performance-client";

export default async function CampaignPerformancePage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <CampaignPerformanceClient />;
}
