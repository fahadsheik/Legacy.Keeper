export const dynamic = "force-dynamic";

import { getSupportUserFromCookie } from "@/lib/support/auth";
import { redirect } from "next/navigation";
import { VerificationQueueClient } from "@/components/support/emergency/verification-queue-client";

export default async function VerificationQueuePage() {
  const user = await getSupportUserFromCookie();
  if (!user) redirect("/admin/login");
  return <VerificationQueueClient />;
}
