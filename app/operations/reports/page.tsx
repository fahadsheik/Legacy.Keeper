export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { UserAcquisitionClient } from "@/components/operations/reports/user-acquisition-client";

export default async function OpsReportsPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <UserAcquisitionClient />;
}
