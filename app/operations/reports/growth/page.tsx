export const dynamic = "force-dynamic";

import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { redirect } from "next/navigation";
import { UserGrowthClient } from "@/components/operations/reports/user-growth-client";

export default async function UserGrowthPage() {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");
  return <UserGrowthClient />;
}
