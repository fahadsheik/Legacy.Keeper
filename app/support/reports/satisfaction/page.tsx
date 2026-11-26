export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { UserSatisfactionClient } from "@/components/support/reports/user-satisfaction-client";

export default async function UserSatisfactionPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <UserSatisfactionClient />;
}
