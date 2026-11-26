export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { CommissionManagementClient } from "@/components/operations/affiliate/commission-management-client";

export default async function CommissionManagementPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <CommissionManagementClient />;
}
