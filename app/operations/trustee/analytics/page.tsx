export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { RelationshipAnalyticsClient } from "@/components/operations/trustee/relationship-analytics-client";

export default async function RelationshipAnalyticsPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <RelationshipAnalyticsClient />;
}
