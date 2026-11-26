export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { EscalatedTicketsClient } from "@/components/support/tickets/escalated-tickets-client";

export default async function EscalatedTicketsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <EscalatedTicketsClient agentName={(user as any).name || "Me"} />;
}
