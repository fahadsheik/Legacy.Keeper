export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { ConversionOpportunitiesClient } from "@/components/operations/trustee/conversion-opportunities-client";

export default async function ConversionOpportunitiesPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <ConversionOpportunitiesClient />;
}
