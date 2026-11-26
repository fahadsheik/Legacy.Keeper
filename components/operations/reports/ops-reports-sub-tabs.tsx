"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "User Growth",            href: "/operations/reports/growth" },
  { label: "Affiliate Performance",  href: "/operations/reports/affiliate" },
  { label: "Campaign Effectiveness", href: "/operations/reports/campaigns" },
];

export function OpsReportsSubTabs() {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 border-b border-gray-200">
      {TABS.map(tab => (
        <Link key={tab.href} href={tab.href}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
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
