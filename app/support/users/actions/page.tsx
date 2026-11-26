export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { QuickActionsClient } from "@/components/support/users/quick-actions-client";

export default async function QuickActionsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <QuickActionsClient />;
}
