import { redirect } from "next/navigation";
import { getSupportUserFromCookie } from "@/lib/support/auth";
import { SupportShell } from "@/components/support/support-shell";

export default async function SupportLayout({ children }: { children: React.ReactNode }) {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <SupportShell>{children}</SupportShell>;
}
