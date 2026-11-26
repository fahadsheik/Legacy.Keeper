"use client";

import Link from "next/link";
import {
  HeadphonesIcon, Briefcase, TrendingUp,
  Clock, BarChart2, Percent, ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const TABS = [
  { key: "overview",    label: "Overview",          href: "/admin/dashboard/team" },
  { key: "support",     label: "Support Team",       href: "/admin/dashboard/team/support" },
  { key: "operations",  label: "Operations Team",    href: "/admin/dashboard/operations" },
  { key: "affiliates",  label: "Affiliate Program",  href: "/admin/dashboard/affiliates" },
];

const SECTIONS = [
  {
    title: "Support Team",
    description: "Manage support agents, monitor ticket queues, track resolution times and agent performance.",
    href: "/admin/dashboard/team/support",
    icon: HeadphonesIcon,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    metrics: ["Agent availability", "Ticket resolution", "Customer satisfaction"],
  },
  {
    title: "Operations Team",
    description: "Assign tasks, manage team members, track activity logs and operational workflows.",
    href: "/admin/dashboard/operations",
    icon: Briefcase,
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    metrics: ["Task assignment", "Activity logs", "Team performance"],
  },
  {
    title: "Affiliate Program",
    description: "Manage affiliate partners, track referrals, and process commission payouts.",
    href: "/admin/dashboard/affiliates",
    icon: TrendingUp,
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    metrics: ["Referral tracking", "Commission payouts", "Campaign efficiency"],
  },
];

export function TeamManagementClient({
  supportCount,
  operationsCount,
  affiliatesCount,
  avgResolutionHrs,
  campaignEfficiency,
  conversionRate,
}: {
  supportCount: number;
  operationsCount: number;
  affiliatesCount: number;
  avgResolutionHrs: number;
  campaignEfficiency: number;
  conversionRate: number;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
        <p className="text-sm text-gray-500 mt-1">Oversee support, operations, and affiliate teams</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "overview"
                ? "border-[#0a2642] text-[#0a2642]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Top stat cards — team sizes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full"><HeadphonesIcon className="h-5 w-5 text-blue-600" /></div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Support Team</p>
            <p className="text-2xl font-bold text-gray-900">{supportCount} <span className="text-sm font-normal text-gray-400">Agents</span></p>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-full"><Briefcase className="h-5 w-5 text-purple-600" /></div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Operations Team</p>
            <p className="text-2xl font-bold text-gray-900">{operationsCount} <span className="text-sm font-normal text-gray-400">Members</span></p>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><TrendingUp className="h-5 w-5 text-green-600" /></div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Affiliates</p>
            <p className="text-2xl font-bold text-gray-900">{affiliatesCount} <span className="text-sm font-normal text-gray-400">Active</span></p>
          </div>
        </CardContent></Card>
      </div>

      {/* Performance metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-orange-100 rounded-full"><Clock className="h-5 w-5 text-orange-500" /></div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Avg Resolution Time</p>
            <p className="text-2xl font-bold text-gray-900">{avgResolutionHrs} <span className="text-sm font-normal text-gray-400">hrs</span></p>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-teal-100 rounded-full"><BarChart2 className="h-5 w-5 text-teal-600" /></div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Avg Campaign Efficiency</p>
            <p className="text-2xl font-bold text-gray-900">{campaignEfficiency}<span className="text-sm font-normal text-gray-400">%</span></p>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-indigo-100 rounded-full"><Percent className="h-5 w-5 text-indigo-600" /></div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Conv. Rate</p>
            <p className="text-2xl font-bold text-gray-900">{conversionRate}<span className="text-sm font-normal text-gray-400">%</span></p>
          </div>
        </CardContent></Card>
      </div>

      {/* Section cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SECTIONS.map((s) => (
          <Link key={s.title} href={s.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 flex flex-col gap-4 h-full">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${s.iconBg}`}>
                    <s.icon className={`h-5 w-5 ${s.iconColor}`} />
                  </div>
                  <h3 className="font-semibold text-gray-900">{s.title}</h3>
                </div>
                <p className="text-sm text-gray-500 flex-1">{s.description}</p>
                <ul className="space-y-1">
                  {s.metrics.map((m) => (
                    <li key={m} className="text-xs text-gray-400 flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-gray-300 shrink-0" />
                      {m}
                    </li>
                  ))}
                </ul>
                <div className={`flex items-center gap-1 text-xs font-medium mt-1 ${s.iconColor}`}>
                  Manage <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
