export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { NewUsersClient } from "@/components/operations/users/new-users-client";

export default async function NewUsersPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <NewUsersClient />;
}
