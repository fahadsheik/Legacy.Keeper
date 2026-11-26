export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { HelpResourcesClient } from "@/components/support/users/help-resources-client";

export default async function HelpResourcesPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <HelpResourcesClient />;
}
