"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Shield, LayoutDashboard, Receipt, CreditCard, FileText, FileArchive, Users, Smartphone, ScrollText, Briefcase, LogOut } from "lucide-react"
import { RoleProvider } from "@/components/dashboard/role-context"
import { SuccessModalProvider } from "@/components/providers/success-modal-provider"
import { TopBar } from "@/components/dashboard/top-bar"
import { getTrusteeHubDataByToken } from "@/app/actions/trustees"
import TrusteeHubContent from "@/components/dashboard/trustee-hub-content"

const SIDEBAR_LINKS = [
  { title: "Transactions",                          icon: Receipt,      group: "Finance" },
  { title: "Debts and Loans",                       icon: CreditCard,   group: "Finance" },
  { title: "Deposits and Investments",              icon: CreditCard,   group: "Finance" },
  { title: "Insurance",                             icon: Shield,       group: "Family" },
  { title: "Documents Store",                       icon: FileText,     group: "Family" },
  { title: "Health Records",                        icon: FileArchive,  group: "Family" },
  { title: "Family Vaults",                         icon: Users,        group: "Family" },
  { title: "Digital Accounts and Subscriptions",    icon: Smartphone,   group: "Family" },
  { title: "Will and Successions",                  icon: ScrollText,   group: "Financial Planning" },
  { title: "Business Plans",                        icon: Briefcase,    group: "Financial Planning" },
]
const GROUPS = ["Finance", "Family", "Financial Planning"]

function TrusteeSidebar({ ownerName }: { ownerName: string }) {
  return (
    <aside className="hidden w-64 flex-col border-r bg-white md:flex fixed inset-y-0 left-0 z-30 top-16">
      <div className="flex h-14 items-center border-b px-4">
        <div className="flex items-center font-semibold text-sm text-gray-700 gap-2">
          <LayoutDashboard className="h-5 w-5" />
          Trustee Hub
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        {/* Dashboard — active */}
        <ul className="space-y-1 mb-4">
          <li>
            <div className="flex items-center rounded-md px-3 py-2 text-sm font-medium bg-[#0a2642] text-white">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </div>
          </li>
        </ul>

        {/* All other links redirect to signup */}
        {GROUPS.map(group => (
          <div key={group} className="mt-5">
            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">{group}</h3>
            <ul className="space-y-1">
              {SIDEBAR_LINKS.filter(l => l.group === group).map(link => (
                <li key={link.title}>
                  <a
                    href={`/signup?name=${encodeURIComponent(ownerName || "")}&email=&role=trustee&token=${new URLSearchParams(window.location.search).get("token") || ""}`}
                    className="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
                  >
                    <link.icon className="mr-2 h-4 w-4" />
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Logout */}
        <div className="mt-6">
          <a
            href="/"
            className="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </a>
        </div>
      </nav>
    </aside>
  )
}

function TrusteeHubInner({ data }: { data: any }) {
  return (
    <RoleProvider initialRole={{
      id: `trustee-hub-${data.trusteeId}`,
      name: "trustee",
      relatedUser: { id: data.owner.id, name: data.owner.name, email: data.owner.email },
      user: { email: data.trusteeEmail, name: data.trusteeName },
    }}>
      <SuccessModalProvider>
        <div className="flex min-h-screen flex-col">
          <div className="fixed top-0 left-0 right-0 z-40">
            <TopBar />
          </div>
          <div className="flex flex-1 pt-16">
            <TrusteeSidebar ownerName={data.owner.name} />
            <main className="flex-1 ml-64 overflow-y-auto bg-gray-50 p-6 h-[calc(100vh-4rem)]">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Welcome!</h1>
                <p className="text-sm text-gray-500">Check Your Dashboard</p>
              </div>
              <TrusteeHubContent data={data} />
            </main>
          </div>
        </div>
      </SuccessModalProvider>
    </RoleProvider>
  )
}

function TrusteeHubPageContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) { setError("Missing token."); return }
    getTrusteeHubDataByToken(token).then(res => {
      if (res.success) setData(res.data)
      else setError(res.error || "Failed to load trustee data.")
    })
  }, [token])

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Shield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-sm">{error}</p>
      </div>
    </div>
  )

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
    </div>
  )

  return <TrusteeHubInner data={data} />
}

export default function TrusteeHubPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <TrusteeHubPageContent />
    </Suspense>
  )
}
