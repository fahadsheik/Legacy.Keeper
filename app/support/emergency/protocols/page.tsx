export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { EscalationProtocolsClient } from "@/components/support/emergency/escalation-protocols-client";

export default async function EscalationProtocolsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <EscalationProtocolsClient />;
}
