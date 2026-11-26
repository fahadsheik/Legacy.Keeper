"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ResponsiveGrid } from "@/components/layout/responsive-grid";
import { Users, UserPlus, TrendingUp, IndianRupee, Megaphone, Network } from "lucide-react";

const stats = [
  { label: "Total Users",       value: "1,245", change: "+8%",  trend: "up",   icon: Users,       color: "text-blue-600",   bg: "bg-blue-50" },
  { label: "New This Month",    value: "94",    change: "+12%", trend: "up",   icon: UserPlus,    color: "text-green-600",  bg: "bg-green-50" },
  { label: "Trial → Paid Conv.",value: "6.7%",  change: "+0.4%",trend: "up",   icon: TrendingUp,  color: "text-purple-600", bg: "bg-purple-50" },
  { label: "Monthly Revenue",   value: "₹1.3L", change: "+4%",  trend: "up",   icon: IndianRupee, color: "text-amber-600",  bg: "bg-amber-50" },
  { label: "Active Campaigns",  value: "5",     change: "+2",   trend: "up",   icon: Megaphone,   color: "text-indigo-600", bg: "bg-indigo-50" },
  { label: "Active Affiliates", value: "38",    change: "+5",   trend: "up",   icon: Network,     color: "text-teal-600",   bg: "bg-teal-50" },
];

/**
 * QuickStats component displaying key metrics in a responsive grid
 * Validates: Requirements 12.1, 12.2
 */
export function QuickStats() {
  return (
    <ResponsiveGrid cols={{ mobile: 2, tablet: 3, desktop: 3 }} gap="md">
      {stats.map(s => {
        const Icon = s.icon;
        return (
          <Card key={s.label}>
            <CardContent className="p-4 sm:p-6">
              <div className={`inline-flex p-2 rounded-lg ${s.bg} mb-3`}>
                <Icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <p className="text-xs text-muted-foreground leading-tight">{s.label}</p>
              <p className="text-xl sm:text-2xl font-bold mt-1">{s.value}</p>
              <p className="text-xs text-green-600 font-medium mt-0.5">{s.change} MoM</p>
            </CardContent>
          </Card>
        );
      })}
    </ResponsiveGrid>
  );
}
