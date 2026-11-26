"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard, Users, UserCheck, TrendingUp, Briefcase,
  DollarSign, BarChart2, Settings, ShieldAlert, FileText,
  HeadphonesIcon, Activity, LogOut,
} from "lucide-react"
import { logoutUser } from "@/app/actions/auth-actions"

const adminNav = [
  {
    group: null,
    links: [
      { title: "Home", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    group: "User Management",
    links: [
      { title: "All Users",            href: "/admin/dashboard/users",              icon: Users },
      { title: "Trial Users",          href: "/admin/dashboard/users/trial",        icon: Users },
      { title: "Paid Subscribers",     href: "/admin/dashboard/users/paid",         icon: Users },
      { title: "Trustees & Nominees",  href: "/admin/dashboard/users/trustees",     icon: UserCheck },
    ],
  },
  {
    group: "Team Management",
    links: [
      { title: "Support Team",      href: "/admin/dashboard/team/support", icon: HeadphonesIcon },
      { title: "Operations Team",   href: "/admin/dashboard/operations",   icon: Briefcase },
      { title: "Affiliate Program", href: "/admin/dashboard/affiliates",   icon: TrendingUp },
    ],
  },
  {
    group: "Finance",
    links: [
      { title: "Revenue Reports",    href: "/admin/dashboard/finance/revenue",    icon: BarChart2 },
      { title: "Commission Payouts", href: "/admin/dashboard/finance/payouts",    icon: DollarSign },
      { title: "Pricing Management", href: "/admin/dashboard/finance/pricing",    icon: DollarSign },
    ],
  },
  {
    group: "System",
    links: [
      { title: "Access Controls",   href: "/admin/dashboard/access-controls",      icon: ShieldAlert },
      { title: "Feature Management",href: "/admin/dashboard/feature-management",    icon: Settings },
      { title: "Maintenance",       href: "/admin/dashboard/maintenance", icon: Settings },
    ],
  },
  {
    group: "Emergency Access",
    links: [
      { title: "Pending Requests", href: "/admin/dashboard/emergency/requests", icon: ShieldAlert },
      { title: "Access Logs",      href: "/admin/dashboard/emergency/logs",     icon: Activity },
      { title: "Protocol Settings",href: "/admin/dashboard/emergency/protocol", icon: Settings },
    ],
  },
  {
    group: "Reports",
    links: [
      { title: "Executive Summary", href: "/admin/dashboard/reports/summary",    icon: FileText },
      { title: "User Analytics",    href: "/admin/dashboard/reports/analytics",  icon: BarChart2 },
      { title: "Team Performance",  href: "/admin/dashboard/reports/team",       icon: Activity },
    ],
  },
  {
    group: "Settings",
    links: [
      { title: "Account Settings",        href: "/admin/dashboard/settings",              icon: Settings },
      { title: "Notification Preferences",href: "/admin/dashboard/settings/notifications",icon: Settings },
    ],
  },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden w-64 flex-col border-r bg-white md:flex fixed inset-y-0 left-0 z-30">
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/admin/dashboard" className="flex items-center font-semibold text-[#0a2642]">
          <ShieldAlert className="mr-2 h-5 w-5" />
          Super Admin
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        {adminNav.map((section, si) => (
          <div key={si} className={section.group ? "mt-5" : ""}>
            {section.group && (
              <h3 className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {section.group}
              </h3>
            )}
            <ul className="space-y-0.5">
              {section.links.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      pathname === link.href
                        ? "bg-gray-100 text-gray-900"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <link.icon className="mr-2 h-4 w-4 shrink-0" />
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Logout */}
        <div className="mt-6 border-t pt-4">
          <form action={logoutUser}>
            <button
              type="submit"
              className="flex items-center w-full rounded-md px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </button>
          </form>
        </div>
      </nav>
    </aside>
  )
}
