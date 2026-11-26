export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { ContactTemplatesClient } from "@/components/support/emergency/contact-templates-client";

export default async function ContactTemplatesPage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <ContactTemplatesClient />;
}
