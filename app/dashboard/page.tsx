import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { redirect } from "next/navigation"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { SummaryCards } from "@/components/dashboard/summary-cards"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Suspense, lazy } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import Link from "next/link"
import TrusteeRequests from "@/components/dashboard/trustee-requests"
import PermissionRequiredClientWrapper from "@/components/dashboard/permission-required-client-wrapper"
import { ResponsiveGrid } from "@/components/layout/responsive-grid"
import { ChartLoadingSkeleton, TableLoadingSkeleton } from "@/components/ui/loading-states"
import { SpaceReserved } from "@/components/performance/space-reserved"

// Lazy load below-the-fold components for better performance
// These components are not immediately visible on page load
const FinancialChart = lazy(() => import("@/components/dashboard/financial-chart").then(mod => ({ default: mod.FinancialChart })))
const TransactionsTable = lazy(() => import("@/components/dashboard/transactions-table").then(mod => ({ default: mod.TransactionsTable })))

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

// Separate components for parallel loading
async function DashboardData({ userId }: { userId: string }) {
  let debugInfo = "";
  try {
    const pb = await getAuthenticatedPocketBase();
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();

    // Get current role from session
    let currentRole = null;
    try {
      currentRole = await getCurrentRoleFromSession();
    } catch (error) {
      console.error("Error getting current role:", error);
    }

    debugInfo += `CurrentRole: ${JSON.stringify(currentRole)}\n`;

    // If user is a nominee, show permission required UI
    if (currentRole?.name === "nominee") {
      // Full list of possible sections
      const allSections = ["Family", "Finance", "Financial Planning"];
      // Get the categories the user has access to (default to empty array if undefined)
      const userAccess = Array.isArray(currentRole.accessCategories) ? currentRole.accessCategories : [];
      // Find which sections are missing
      const missingSections = allSections.filter(section => !userAccess.includes(section));

      return (
        <PermissionRequiredClientWrapper
          missingSections={missingSections}
          nomineeEmail={currentRole.user?.email}
          nomineeName={currentRole.user?.name}
        />
      );
    }

    // If user is a trustee, only show welcome text and trustee requests
    if (currentRole?.name === "trustee") {
      debugInfo += "Rendering trustee branch.\n";
      // Fetch the current user's data (the trustee)
      let trusteeData = null;
      try {
        trusteeData = await pb.collection("users").getOne(userId);
      } catch {}
      return (
        <>
          <DashboardHeader userData={trusteeData} />
          <TrusteeRequests />
        </>
      );
    }

    debugInfo += "Rendering user/other role branch.\n";
    // For other roles, show full dashboard
    // Parallel data fetching for better performance
    const [userData, requestsData, trusteesData, nomineesData, transactionsData, remindersData] = await Promise.all([
      pb.collection("users").getOne(userId).catch(() => null),
      pb.collection("requests").getList(1, 200, { filter: `recipient_id = "${userId}"` }).then(r => r.items).catch(() => []),
      pb.collection("trustees").getList(1, 200, { filter: `user_id = "${userId}"` }).then(r => r.items).catch(() => []),
      pb.collection("nominees").getList(1, 200, { filter: `user_id = "${userId}"` }).then(r => r.items).catch(() => []),
      pb.collection("transactions").getList(1, 5, { filter: `user_id = "${userId}"`, sort: "-date" }).then(r => r.items).catch(() => []),
      pb.collection("reminders").getList(1, 5, { filter: `user_id = "${userId}"`, sort: "-start_date" }).then(r => r.items).catch(() => []),
    ]);

    // Calculate summary data
    const pendingRequests = (requestsData as any[])?.filter((req) => req.status === "pending").length || 0;
    const trusteesCount = (trusteesData as any[])?.length || 0;
    const nomineesCount = (nomineesData as any[])?.length || 0;

    const summaryData = {
      requests: pendingRequests,
      trustees: trusteesCount,
      nominees: nomineesCount,
    };

    return (
      <>
        {/* Header with responsive quick actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <DashboardHeader userData={userData} />
          <div className="quick-actions flex flex-col gap-2 sm:flex-row">
            <Link
              href="/dashboard/transactions"
              className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors min-h-[44px]"
            >
              Add Transaction
            </Link>
            <Link
              href="/dashboard/requests"
              className="inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors min-h-[44px]"
            >
              Create Request
            </Link>
          </div>
        </div>

        {/* Summary cards with ResponsiveGrid */}
        <SummaryCards summaryData={summaryData} />

        {/* Financial chart with responsive padding, lazy loading, and space reservation */}
        <SpaceReserved minHeight="384px" className="rounded-lg border bg-white p-4 sm:p-6 financial-chart">
          <Suspense fallback={<ChartLoadingSkeleton />}>
            <FinancialChart transactionsData={transactionsData || []} />
          </Suspense>
        </SpaceReserved>

        {/* Tabs with responsive styling and space reservation */}
        <SpaceReserved minHeight="320px" className="space-y-4 recent-transactions">
          <Tabs defaultValue="transactions">
            <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex">
              <TabsTrigger value="transactions" className="min-h-[44px]">
                Recent Transactions
              </TabsTrigger>
              <TabsTrigger value="reminders" className="min-h-[44px]">
                Upcoming Reminders
              </TabsTrigger>
            </TabsList>
            <TabsContent value="transactions" className="space-y-4 p-4 sm:p-6">
              <div className="rounded-lg border bg-white">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b p-4 sm:p-6">
                  <h2 className="text-lg font-medium">Recent Transactions</h2>
                  <Link
                    href="/dashboard/transactions"
                    className="text-sm text-blue-600 hover:text-blue-800 min-h-[44px] inline-flex items-center"
                  >
                    View all
                  </Link>
                </div>
                <Suspense fallback={<TableLoadingSkeleton rows={5} columns={4} />}>
                  <TransactionsTable transactions={transactionsData || []} />
                </Suspense>
              </div>
            </TabsContent>
            <TabsContent value="reminders" className="space-y-4 p-4 sm:p-6">
              <div className="rounded-lg border bg-white">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b p-4 sm:p-6">
                  <h2 className="text-lg font-medium">Upcoming Reminders</h2>
                  <Link
                    href="/dashboard/reminders"
                    className="text-sm text-blue-600 hover:text-blue-800 min-h-[44px] inline-flex items-center"
                  >
                    View all
                  </Link>
                </div>
                <div className="p-4 sm:p-6">
                  {remindersData && remindersData.length > 0 ? (
                    <div className="space-y-3">
                      {remindersData.map((reminder) => (
                        <div key={reminder.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg border p-4 min-h-[44px]">
                          <div>
                            <p className="font-medium">{reminder.reminder_name}</p>
                            <p className="text-sm text-gray-600">{reminder.category}</p>
                          </div>
                          <div className="text-sm text-gray-600">
                            {new Date(reminder.start_date).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-600 py-8">No upcoming reminders</p>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </SpaceReserved>
      </>
    );
  } catch (err) {
    return (
      <div className="p-8 text-red-600">
        Error loading dashboard: {err instanceof Error ? err.message : String(err)}
      </div>
    );
  }
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48 mt-2" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-4 lg:gap-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>

      <Skeleton className="h-96 w-full" />

      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  )
}

export default async function DashboardPage() {
  const { cookies } = await import("next/headers")
  const cookieStore = await cookies()
  const pbAuthCookie = cookieStore.get("pb_auth")?.value

  let userId: string | null = null
  if (pbAuthCookie) {
    try {
      const parsed = JSON.parse(pbAuthCookie)
      userId = parsed?.record?.id ?? null
    } catch {
      // invalid cookie
    }
  }

  if (!userId) {
    redirect("/")
  }

  return (
    <div className="space-y-6">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData userId={userId} />
      </Suspense>
    </div>
  )
}
