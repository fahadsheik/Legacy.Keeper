import { redirect } from "next/navigation";
import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { OperationsShell } from "@/components/operations/operations-shell";

export default async function OperationsLayout({ children }: { children: React.ReactNode }) {
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");

  return <OperationsShell>{children}</OperationsShell>;
}
