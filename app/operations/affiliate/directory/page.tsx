export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { AffiliateDirectoryClient } from "@/components/operations/affiliate/affiliate-directory-client";

export default async function AffiliateDirectoryPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <AffiliateDirectoryClient />;
}
