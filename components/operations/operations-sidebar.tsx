"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, UserPlus, ArrowRightLeft,
  Network, QrCode, IndianRupee, Image,
  Megaphone, Hammer, CalendarClock, BarChart2,
  UserCheck, TrendingUp, FileText, Activity,
  Settings, ChevronDown, ChevronRight, Shield,
} from "lucide-react";
import { useState, useEffect } from "react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ElementType;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    items: [
      { title: "Home", href: "/operations", icon: LayoutDashboard },
    ],
  },
  {
    id: "users",
    label: "User Management",
    icon: Users,
    items: [
      { title: "New Users",           href: "/operations/users/new",        icon: UserPlus },
      { title: "Trial Users",         href: "/operations/users/trial",      icon: Users },
      { title: "Conversion Tracking", href: "/operations/users/conversion", icon: ArrowRightLeft },
    ],
  },
  {
    id: "affiliate",
    label: "Affiliate Program",
    icon: Network,
    items: [
      { title: "Affiliate Directory",  href: "/operations/affiliate/directory",  icon: Network },
      { title: "Referral Codes",       href: "/operations/affiliate/referrals",  icon: QrCode },
      { title: "Commission Management",href: "/operations/affiliate/commissions", icon: IndianRupee },
      { title: "Marketing Materials",  href: "/operations/affiliate/materials",  icon: Image },
    ],
  },
  {
    id: "campaigns",
    label: "Campaigns",
    icon: Megaphone,
    items: [
      { title: "Active Campaigns",    href: "/operations/campaigns",           icon: Megaphone },
      { title: "Campaign Builder",    href: "/operations/campaigns/builder",   icon: Hammer },
      { title: "Schedule Manager",    href: "/operations/campaigns/schedule",  icon: CalendarClock },
      { title: "Performance Analytics",href: "/operations/campaigns/analytics",icon: BarChart2 },
    ],
  },
  {
    id: "trustee",
    label: "Trustee & Nominee",
    icon: UserCheck,
    items: [
      { title: "Conversion Opportunities", href: "/operations/trustee/opportunities", icon: TrendingUp },
      { title: "Relationship Analytics",   href: "/operations/trustee/analytics",     icon: Activity },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    icon: FileText,
    items: [
      { title: "User Acquisition",      href: "/operations/reports",            icon: TrendingUp },
      { title: "Affiliate Performance", href: "/operations/reports/affiliate",  icon: Network },
      { title: "Campaign Effectiveness",href: "/operations/reports/campaigns",  icon: BarChart2 },
    ],
  },
  {
    id: "legacy-protocol",
    label: "Legacy Protocol",
    icon: Shield,
    items: [
      { title: "Legacy Protocol", href: "/operations/legacy-protocol", icon: Shield },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    items: [
      { title: "Settings", href: "/operations/settings", icon: Settings },
    ],
  },
];

export function OperationsSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [legacyPendingCount, setLegacyPendingCount] = useState<number>(0);

  // Fetch pending legacy protocol count on mount and on navigation
  useEffect(() => {
    fetch("/api/operations/legacy-protocol-count")
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.count === "number") {
          setLegacyPendingCount(data.count);
        }
      })
      .catch(() => {
        // Silently ignore — badge simply won't show on error
      });
  }, [pathname]);

  const toggle = (id: string) =>
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));

  const isGroupActive = (group: NavGroup) =>
    group.items.some(item => pathname === item.href || pathname.startsWith(item.href + "/"));

  return (
    <aside className="hidden w-64 flex-col border-r bg-white md:flex fixed inset-y-0 left-0 z-30 pt-14">
      <nav className="flex-1 overflow-y-auto p-3 scrollbar-hide">
        {navGroups.map(group => {
          const isOpen = collapsed[group.id] === undefined ? true : !collapsed[group.id];
          const groupActive = isGroupActive(group);
          const GroupIcon = group.icon;

          return (
            <div key={group.id} className="mb-1">
              <button
                onClick={() => toggle(group.id)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-semibold transition-colors",
                  groupActive
                    ? "bg-[#0a2642]/5 text-[#0a2642]"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                )}
              >
                <div className="flex items-center gap-2">
                  <GroupIcon className="h-4 w-4 shrink-0" />
                  {group.label}
                  {group.id === "legacy-protocol" && legacyPendingCount > 0 && (
                    <span className="ml-1 inline-flex items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                      {legacyPendingCount}
                    </span>
                  )}
                </div>
                {isOpen
                  ? <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                  : <ChevronRight className="h-3.5 w-3.5 opacity-50" />}
              </button>

              {isOpen && (
                <ul className="mt-0.5 ml-3 pl-3 border-l border-gray-100 space-y-0.5">
                  {group.items.map(item => {
                    const ItemIcon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors",
                            active
                              ? "bg-[#0a2642] text-white font-medium"
                              : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                          )}
                        >
                          <ItemIcon className="h-3.5 w-3.5 shrink-0" />
                          {item.title}
                          {item.href === "/operations/legacy-protocol" && legacyPendingCount > 0 && (
                            <span className={cn(
                              "ml-auto inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                              active ? "bg-white text-[#0a2642]" : "bg-red-500 text-white"
                            )}>
                              {legacyPendingCount}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
