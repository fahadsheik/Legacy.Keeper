import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { cookies } from "next/headers"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"
import { redirect } from "next/navigation"
import { getDepositsInvestments, getDepositsInvestmentsStats } from "@/app/actions/deposits-investments"
import DepositsInvestmentsClient from "@/components/deposits-investments/deposits-investments-client"
import type { DepositInvestment } from "@/lib/pocketbase/types"

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export default async function DepositsInvestmentsPage() {
  const cookieStore = await cookies()
  const user = await getUserFromCookie()

  if (!user) {
    redirect("/");
  }

  const pb = await getAuthenticatedPocketBase()

  // Get current role from session (if available)
  let currentRole = null;
  try {
    currentRole = await getCurrentRoleFromSession();
  } catch (error) {
    console.error("Error getting current role:", error);
  }

  // --- GUARD: Only allow access if user is not nominee, or nominee with 'Finance' access ---
  if (
    currentRole?.name === "nominee" &&
    (!currentRole.accessCategories || !currentRole.accessCategories.includes("Finance"))
  ) {
    redirect("/dashboard")
  }

  // Determine the correct userId to fetch data for
  let userId = user.id;
  if (currentRole?.name === "nominee" && currentRole.relatedUser?.email) {
    try {
      const result = await pb.collection("users").getList(1, 1, {
        filter: `email = "${currentRole.relatedUser.email}"`,
        fields: "id",
      });
      if (result.items[0]?.id) userId = result.items[0].id;
    } catch {}
  }

  // Fetch data for the correct user
  const depositsResponse = await getDepositsInvestments(userId);
  const statsResponse = await getDepositsInvestmentsStats(userId);

  // Ensure we have the correct types for the client component
  const initialDeposits: DepositInvestment[] = depositsResponse.success && depositsResponse.data ? depositsResponse.data as any : [];
  const initialStats = statsResponse.success && statsResponse.data ? statsResponse.data : { totalAmount: 0, count: 0 };

  return (
    <DepositsInvestmentsClient
      userId={userId}
      initialDeposits={initialDeposits}
      initialStats={initialStats}
    />
  );
}
