export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { AffiliatePerformanceClient } from "@/components/operations/reports/affiliate-performance-client";

export default async function AffiliatePerformancePage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <AffiliatePerformanceClient />;
}
