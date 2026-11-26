export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { CommonSolutionsClient } from "@/components/support/kb/common-solutions-client";

export default async function CommonSolutionsPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <CommonSolutionsClient />;
}
