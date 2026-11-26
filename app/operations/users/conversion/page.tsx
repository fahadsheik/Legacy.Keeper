export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { ConversionTrackingClient } from "@/components/operations/users/conversion-tracking-client";

export default async function ConversionTrackingPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <ConversionTrackingClient />;
}
