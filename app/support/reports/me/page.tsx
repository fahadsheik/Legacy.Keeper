export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { MyPerformanceClient } from "@/components/support/reports/my-performance-client";

export default async function MyPerformancePage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <MyPerformanceClient agentName={(user as any).name || "Agent"} />;
}
