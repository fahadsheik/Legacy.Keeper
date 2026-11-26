"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Network, TrendingUp, IndianRupee } from "lucide-react";

const affiliates = [
  { name: "Rohan Mehta",    referrals: 18, conv: 4, commission: 4000,  tier: "Gold",   trend: "up" },
  { name: "Sneha Iyer",     referrals: 14, conv: 3, commission: 3000,  tier: "Silver", trend: "up" },
  { name: "Arjun Kapoor",   referrals: 11, conv: 2, commission: 2000,  tier: "Silver", trend: "down" },
  { name: "Priya Nair",     referrals: 9,  conv: 2, commission: 2000,  tier: "Bronze", trend: "up" },
  { name: "Vikram Singh",   referrals: 7,  conv: 1, commission: 1000,  tier: "Bronze", trend: "down" },
];

const tierColor: Record<string, string> = {
  Gold:   "bg-amber-100 text-amber-700",
  Silver: "bg-gray-100 text-gray-700",
  Bronze: "bg-orange-100 text-orange-700",
};

/**
 * AffiliateActivity component with responsive layout
 * Validates: Requirements 12.1, 12.2
 */
export function AffiliateActivity() {
  return (
    <Card>
      <CardHeader className="pb-2 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Network className="h-4 w-4 text-teal-600" /> Affiliate Activity
          </CardTitle>
          <span className="text-xs text-muted-foreground">Top performers this month</span>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0">
        <div className="space-y-3">
          {/* Summary row */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
            {[
              { label: "Total Referrals", value: "59", icon: Network, color: "text-teal-600", bg: "bg-teal-50" },
              { label: "Conversions",     value: "12", icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
              { label: "Commissions",     value: "₹12K", icon: IndianRupee, color: "text-amber-600", bg: "bg-amber-50" },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className={`rounded-lg p-2 sm:p-3 ${s.bg} text-center`}>
                  <Icon className={`h-3 w-3 sm:h-4 sm:w-4 ${s.color} mx-auto mb-1`} />
                  <p className={`text-base sm:text-lg font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-muted-foreground hidden sm:block">{s.label}</p>
                </div>
              );
            })}
          </div>

          {/* Affiliate list */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-1.5 text-xs font-semibold text-muted-foreground">Affiliate</th>
                  <th className="text-center py-1.5 text-xs font-semibold text-muted-foreground">Refs</th>
                  <th className="text-center py-1.5 text-xs font-semibold text-muted-foreground">Conv.</th>
                  <th className="text-right py-1.5 text-xs font-semibold text-muted-foreground">Commission</th>
                </tr>
              </thead>
              <tbody>
                {affiliates.map(a => (
                  <tr key={a.name} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">
                          {a.name[0]}
                        </div>
                        <div>
                          <p className="text-xs font-medium">{a.name}</p>
                          <Badge className={`text-xs border-0 ${tierColor[a.tier]}`}>{a.tier}</Badge>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 text-center text-xs font-medium">{a.referrals}</td>
                    <td className="py-2 text-center text-xs font-medium text-green-600">{a.conv}</td>
                    <td className="py-2 text-right text-xs font-semibold">₹{a.commission.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
