export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { AssignedTicketsClient } from "@/components/support/tickets/assigned-tickets-client";

export default async function AssignedTicketsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <AssignedTicketsClient agentName={(user as any).name || "Me"} />;
}
