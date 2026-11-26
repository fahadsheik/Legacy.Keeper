export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { ActiveCampaignsClient } from "@/components/operations/campaigns/active-campaigns-client";

export default async function ActiveCampaignsPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <ActiveCampaignsClient />;
}
