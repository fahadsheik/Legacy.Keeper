export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { MarketingMaterialsClient } from "@/components/operations/affiliate/marketing-materials-client";

export default async function MarketingMaterialsPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <MarketingMaterialsClient />;
}
