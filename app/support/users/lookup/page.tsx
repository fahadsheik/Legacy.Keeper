export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { UserLookupClient } from "@/components/support/users/user-lookup-client";

export default async function UserLookupPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <UserLookupClient />;
}
