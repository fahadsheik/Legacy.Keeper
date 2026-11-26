"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "User Acquisition",      href: "/operations/reports" },
  { label: "Affiliate Performance", href: "/operations/reports/affiliate" },
  { label: "Campaign Performance",  href: "/operations/reports/campaigns" },
  { label: "Storage & System Health",href: "/operations/reports/system" },
];

export function OpsReportsTabs() {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 border-b border-gray-200 flex-wrap">
      {TABS.map(tab => (
        <Link key={tab.href} href={tab.href}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
            pathname === tab.href
              ? "border-[#0a2642] text-[#0a2642]"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}>
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
