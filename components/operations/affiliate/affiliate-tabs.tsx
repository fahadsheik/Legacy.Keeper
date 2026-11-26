"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "Affiliate Directory",   href: "/operations/affiliate/directory" },
  { label: "Referral Codes",        href: "/operations/affiliate/referrals" },
  { label: "Commission Management", href: "/operations/affiliate/commissions" },
  { label: "Marketing Materials",   href: "/operations/affiliate/materials" },
];

export function AffiliateTabs() {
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
