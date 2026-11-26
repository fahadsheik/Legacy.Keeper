export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { TemplateLibraryClient } from "@/components/support/kb/template-library-client";

export default async function TemplateLibraryPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <TemplateLibraryClient />;
}
