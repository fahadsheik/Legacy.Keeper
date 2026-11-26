export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { FeatureGuidesClient } from "@/components/support/kb/feature-guides-client";

export default async function FeatureGuidesPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <FeatureGuidesClient />;
}
