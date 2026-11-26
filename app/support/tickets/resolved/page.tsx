export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { ResolvedTicketsClient } from "@/components/support/tickets/resolved-tickets-client";

export default async function ResolvedTicketsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <ResolvedTicketsClient />;
}
