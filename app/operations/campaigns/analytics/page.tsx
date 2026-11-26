export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { CampaignAnalyticsClient } from "@/components/operations/campaigns/campaign-analytics-client";

export default async function CampaignAnalyticsPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <CampaignAnalyticsClient />;
}
