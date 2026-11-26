export const dynamic = "force-dynamic";

import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { OperationsHomeClient } from "@/components/operations/operations-home-client";

export default async function OperationsHomePage() {
  const user = await getUserFromCookie();
  if (!user) redirect("/admin/login");
  return <OperationsHomeClient />;
}
