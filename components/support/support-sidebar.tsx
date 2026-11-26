"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Ticket, ClipboardList, CheckCircle, AlertOctagon,
  Users, Zap, BookOpen, ShieldAlert, FileText, Library, BookMarked,
  BarChart2, TrendingUp, Star, Settings, ChevronDown, ChevronRight,
  HeadphonesIcon,
} from "lucide-react";
import { useState } from "react";

interface NavItem { title: string; href: string; icon: React.ElementType; }
interface NavGroup { id: string; label: string; icon: React.ElementType; items: NavItem[]; }

const navGroups: NavGroup[] = [
  {
    id: "dashboard", label: "Dashboard", icon: LayoutDashboard,
    items: [{ title: "Home", href: "/support", icon: LayoutDashboard }],
  },
  {
    id: "tickets", label: "Ticket Management", icon: Ticket,
    items: [
      { title: "Open Tickets",      href: "/support/tickets/open",      icon: Ticket },
      { title: "My Assigned",       href: "/support/tickets/assigned",  icon: ClipboardList },
      { title: "Resolved Tickets",  href: "/support/tickets/resolved",  icon: CheckCircle },
      { title: "Escalated Tickets", href: "/support/tickets/escalated", icon: AlertOctagon },
    ],
  },
  {
    id: "user-support", label: "User Support", icon: Users,
    items: [
      { title: "User Lookup",    href: "/support/users/lookup",  icon: Users },
      { title: "Quick Actions",  href: "/support/users/actions", icon: Zap },
      { title: "Help Resources", href: "/support/users/help",    icon: BookOpen },
    ],
  },
  {
    id: "emergency", label: "Emergency Handling", icon: ShieldAlert,
    items: [
      { title: "Verification Queue",    href: "/support/emergency/queue",     icon: ShieldAlert },
      { title: "Contact Templates",     href: "/support/emergency/templates", icon: FileText },
      { title: "Escalation Protocols",  href: "/support/emergency/protocols", icon: AlertOctagon },
    ],
  },
  {
    id: "kb", label: "Knowledge Base", icon: Library,
    items: [
      { title: "Common Solutions", href: "/support/kb/solutions", icon: CheckCircle },
      { title: "Template Library", href: "/support/kb/templates", icon: Library },
      { title: "Feature Guides",   href: "/support/kb/guides",    icon: BookMarked },
    ],
  },
  {
    id: "reports", label: "Reports", icon: BarChart2,
    items: [
      { title: "My Performance",   href: "/support/reports/me",           icon: TrendingUp },
      { title: "Team Metrics",     href: "/support/reports/team",         icon: BarChart2 },
      { title: "User Satisfaction",href: "/support/reports/satisfaction", icon: Star },
    ],
  },
  {
    id: "settings", label: "Settings", icon: Settings,
    items: [{ title: "Settings", href: "/support/settings", icon: Settings }],
  },
];

export function SupportSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));

  const isGroupActive = (g: NavGroup) =>
    g.items.some(i => pathname === i.href || pathname.startsWith(i.href + "/"));

  return (
    <aside className="hidden w-64 flex-col border-r bg-white md:flex fixed inset-y-0 left-0 z-30 pt-14">
      <div className="flex h-10 items-center border-b px-4 bg-[#0f4c75]/5">
        <HeadphonesIcon className="h-4 w-4 text-[#0f4c75] mr-2" />
        <span className="text-xs font-semibold text-[#0f4c75] uppercase tracking-wider">Support Portal</span>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 scrollbar-hide">
        {navGroups.map(group => {
          const isOpen = collapsed[group.id] === undefined ? true : !collapsed[group.id];
          const groupActive = isGroupActive(group);
          const GroupIcon = group.icon;
          return (
            <div key={group.id} className="mb-1">
              <button onClick={() => toggle(group.id)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-semibold transition-colors",
                  groupActive ? "bg-[#0f4c75]/8 text-[#0f4c75]" : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                )}>
                <div className="flex items-center gap-2">
                  <GroupIcon className="h-4 w-4 shrink-0" />
                  {group.label}
                </div>
                {isOpen ? <ChevronDown className="h-3.5 w-3.5 opacity-50" /> : <ChevronRight className="h-3.5 w-3.5 opacity-50" />}
              </button>
              {isOpen && (
                <ul className="mt-0.5 ml-3 pl-3 border-l border-gray-100 space-y-0.5">
                  {group.items.map(item => {
                    const ItemIcon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link href={item.href}
                          className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors",
                            active ? "bg-[#0f4c75] text-white font-medium" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                          )}>
                          <ItemIcon className="h-3.5 w-3.5 shrink-0" />
                          {item.title}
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
