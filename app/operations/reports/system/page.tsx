export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { SystemHealthClient } from "@/components/operations/reports/system-health-client";

export default async function SystemHealthPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <SystemHealthClient />;
}
