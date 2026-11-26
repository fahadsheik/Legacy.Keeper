export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { OpenTicketsClient } from "@/components/support/tickets/open-tickets-client";

export default async function OpenTicketsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <OpenTicketsClient />;
}
