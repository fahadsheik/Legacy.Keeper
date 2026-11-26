export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { SupportHomeClient } from "@/components/support/support-home-client";

export default async function SupportHomePage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/support-login");
  return <SupportHomeClient agentName={(user as any).name || user.email} />;
}
