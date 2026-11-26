"use client"

import { memo, useMemo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Receipt,
  CreditCard,
  FileText,
  Shield,
  FileArchive,
  Users,
  Smartphone,
  ScrollText,
  MessageSquare,
  LogOut,
  Briefcase,
  Bell,
  UserCheck,
  UserPlus,
  Settings,
  HelpCircle,
  Activity,
  Send,
  TrendingUp,
} from "lucide-react"
import { useRole } from "@/components/dashboard/role-context"
import { logoutUser } from "@/app/actions/auth-actions"
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock"

const sidebarLinks = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    group: null,
  },
  {
    title: "Transactions",
    href: "/dashboard/transactions",
    icon: Receipt,
    group: "Finance",
  },
  {
    title: "Debts and Loans",
    href: "/dashboard/debts-loans",
    icon: CreditCard,
    group: "Finance",
  },
  {
    title: "Deposits and Investments",
    href: "/dashboard/deposits-investments",
    icon: CreditCard,
    group: "Finance",
  },
  {
    title: "Insurance",
    href: "/dashboard/insurance",
    icon: Shield,
    group: "Family",
  },
  {
    title: "Documents Store",
    href: "/dashboard/documents",
    icon: FileText,
    group: "Family",
  },
  {
    title: "Health Records",
    href: "/dashboard/health-records",
    icon: FileArchive,
    group: "Family",
  },
  {
    title: "Family Vaults",
    href: "/dashboard/family-vaults",
    icon: Users,
    group: "Family",
  },
  {
    title: "Digital Accounts and Subscriptions",
    href: "/dashboard/digital-accounts",
    icon: Smartphone,
    group: "Family",
  },
  {
    title: "Will and Successions",
    href: "/dashboard/will",
    icon: ScrollText,
    group: "Financial Planning",
  },
  {
    title: "Business Plans",
    href: "/dashboard/business-plans",
    icon: Briefcase,
    group: "Financial Planning",
  },
  {
    title: "Reminders",
    href: "/dashboard/reminders",
    icon: Bell,
    group: null,
  },
  {
    title: "Requests",
    href: "/dashboard/requests",
    icon: MessageSquare,
    group: null,
  },
  {
    title: "Nominees",
    href: "/dashboard/nominees",
    icon: UserPlus,
    group: null,
  },
  {
    title: "Trustees",
    href: "/dashboard/trustees",
    icon: UserCheck,
    group: null,
  },
  {
    title: "User Roles",
    href: "/dashboard/user-roles",
    icon: Users,
    group: null,
  },
  {
    title: "Profile",
    href: "/dashboard/profile",
    icon: Users,
    group: null,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    group: null,
  },
  {
    title: "Notifications",
    href: "/dashboard/notifications",
    icon: Bell,
    group: null,
  },
  {
    title: "Audit Log",
    href: "/dashboard/audit-log",
    icon: Activity,
    group: null,
  },
  {
    title: "Invitation Status",
    href: "/dashboard/invitation-status",
    icon: Send,
    group: null,
  },
  {
    title: "Special Message",
    href: "/dashboard/special-message",
    icon: MessageSquare,
    group: null,
  },
  {
    title: "Help & Support",
    href: "/help",
    icon: HelpCircle,
    group: null,
  },
  {
    title: "Logout",
    href: "/api/auth/logout",
    icon: LogOut,
    group: null,
  },
]

// Memoized sidebar link component
const SidebarLink = memo(({ link, pathname, isAllowed, redirectToSignup }: {
  link: any;
  pathname: string;
  isAllowed: boolean;
  redirectToSignup?: boolean;
}) => {
  if (link.title === "Logout" && isAllowed) {
    return (
      <form action={logoutUser} className="w-full">
        <button
          type="submit"
          className={cn(
            "flex items-center rounded-md px-3 py-2 text-sm font-medium w-full text-left text-gray-500 hover:bg-gray-50 active:bg-gray-100 hover:text-gray-900 min-h-[44px] touch-manipulation"
          )}
          aria-label="Logout from your account"
        >
          <link.icon className="mr-2 h-4 w-4" />
          {link.title}
        </button>
      </form>
    );
  }

  // Trustee: non-dashboard links redirect to registration/sign-up
  if (redirectToSignup) {
    return (
      <Link
        href="/registration"
        className="flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-400 hover:bg-gray-50 active:bg-gray-100 hover:text-gray-600 min-h-[44px] touch-manipulation"
        aria-label={`${link.title} (requires registration)`}
      >
        <link.icon className="mr-2 h-4 w-4" />
        {link.title}
      </Link>
    );
  }

  if (isAllowed) {
    return (
      <Link
        href={link.href}
        className={cn(
          "flex items-center rounded-md px-3 py-2 text-sm font-medium min-h-[44px] touch-manipulation",
          pathname === link.href
            ? "bg-gray-100 text-gray-900"
            : "text-gray-500 hover:bg-gray-50 active:bg-gray-100 hover:text-gray-900",
        )}
        aria-label={`Navigate to ${link.title}`}
        aria-current={pathname === link.href ? "page" : undefined}
      >
        <link.icon className="mr-2 h-4 w-4" />
        {link.title}
      </Link>
    );
  }

  return null;
});

SidebarLink.displayName = "SidebarLink";

export const Sidebar = memo(({ isOpen = false, onClose }: { isOpen?: boolean; onClose?: () => void }) => {
  const pathname = usePathname();
  const { currentRole } = useRole();
  
  // Lock body scroll when sidebar is open on mobile/tablet
  useBodyScrollLock(isOpen);

  // Memoize grouped links to prevent recalculation
  const groupedLinks = useMemo(() => {
    return sidebarLinks.reduce(
      (acc, link) => {
        if (!link.group) {
          if (!acc.ungrouped) acc.ungrouped = [];
          acc.ungrouped.push(link);
        } else {
          if (!acc[link.group]) acc[link.group] = [];
          acc[link.group].push(link);
        }
        return acc;
      },
      {} as Record<string, typeof sidebarLinks>,
    );
  }, []);

  // Get the groups in order
  const groups = useMemo(() => ["Finance", "Family", "Financial Planning"], []);

  // Memoize link access checking
  const isLinkAllowed = useMemo(() => {
    return (link: any) => {
      // Always allow Dashboard and Logout
      if (link.title === "Dashboard" || link.title === "Logout") {
        return true;
      }

      // Trustee role: only Dashboard and Logout are real links
      if (currentRole?.name === "trustee") {
        return false;
      }

      // For regular user role — only show the specified tabs
      if (!currentRole || currentRole.name === "user") {
        const userAllowedTitles = new Set([
          "Transactions",
          "Debts and Loans",
          "Deposits and Investments",
          "Documents Store",
          "Insurance",
          "Health Records",
          "Family Vaults",
          "Digital Accounts and Subscriptions",
          "Will and Successions",
          "Business Plans",
          "Special Message",
        ]);
        return userAllowedTitles.has(link.title);
      }

      // For nominee role
      if (currentRole.name === "nominee") {
        // If no access categories defined, deny access
        if (!currentRole.accessCategories || currentRole.accessCategories.length === 0) {
          return false;
        }

        // Check if the link's group is in access categories
        if (link.group && currentRole.accessCategories.includes(link.group)) {
          return true;
        }

        // Check if the link's title is in access categories
        if (currentRole.accessCategories.includes(link.title)) {
          return true;
        }

        return false;
      }

      // Default deny for unknown roles
      return false;
    };
  }, [currentRole]);

  // Memoized render function
  const renderSidebarLink = useMemo(() => {
    return (link: any, idx: number) => {
      const allowed = isLinkAllowed(link);
      const isTrustee = currentRole?.name === "trustee";
      // For trustee: show all Finance/Family/Financial Planning links but redirect to /registration
      const showAsRedirect =
        isTrustee &&
        link.title !== "Dashboard" &&
        link.title !== "Logout";

      if (!allowed && !showAsRedirect) return null;

      return (
        <SidebarLink
          key={link.href || idx}
          link={link}
          pathname={pathname}
          isAllowed={allowed}
          redirectToSignup={showAsRedirect}
        />
      );
    };
  }, [isLinkAllowed, pathname, currentRole]);

  return (
    <>
      {/* Backdrop overlay for mobile/tablet */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={onClose}
          aria-hidden="true"
          role="presentation"
        />
      )}
      
      <aside 
        id="mobile-sidebar"
        className={`
          w-64 flex-col border-r bg-white fixed inset-y-0 left-0 z-30 sidebar transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:flex
        `}
        aria-label="Main navigation"
        role="navigation"
        aria-hidden={!isOpen && 'true'}
      >
      <div className="flex h-14 items-center border-b px-4 justify-between">
        <Link href="/dashboard" className="flex items-center font-semibold" onClick={onClose}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mr-2 h-6 w-6"
            aria-hidden="true"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Trustee Hub
        </Link>
        {/* Close button for mobile - Minimum 44x44px touch target */}
        <button 
          onClick={onClose}
          className="md:hidden p-2 hover:bg-gray-100 active:bg-gray-200 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center touch-manipulation"
          aria-label="Close navigation menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        <ul className="space-y-2">
          {groupedLinks.ungrouped?.slice(0, 1).map((link, idx) => renderSidebarLink(link, idx))}
        </ul>

        {groups.map((group) => (
          <div key={group} className="mt-6">
            <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-700" role="heading" aria-level="2">{group}</div>
            <ul className="space-y-1">
              {groupedLinks[group]?.map((link, idx) => renderSidebarLink(link, idx))}
            </ul>
          </div>
        ))}

        <div className="mt-6">
          <ul className="space-y-1">
            {groupedLinks.ungrouped?.slice(1).map((link, idx) => renderSidebarLink(link, idx))}
          </ul>
        </div>
      </nav>
    </aside>
    </>
  )
});

Sidebar.displayName = "Sidebar";
