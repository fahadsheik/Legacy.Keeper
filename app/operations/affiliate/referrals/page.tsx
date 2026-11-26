export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { ReferralCodesClient } from "@/components/operations/affiliate/referral-codes-client";

export default async function ReferralCodesPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <ReferralCodesClient />;
}
