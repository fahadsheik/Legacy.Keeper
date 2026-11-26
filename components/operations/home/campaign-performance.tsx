"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Megaphone, TrendingUp } from "lucide-react";

const campaigns = [
  { name: "Trial Expiry Nudge",   status: "active",  reach: 320, conv: 22, rate: 6.9, budget: 80 },
  { name: "Affiliate Onboarding", status: "active",  reach: 180, conv: 14, rate: 7.8, budget: 60 },
  { name: "Re-engagement Email",  status: "active",  reach: 540, conv: 18, rate: 3.3, budget: 45 },
  { name: "Referral Bonus",       status: "paused",  reach: 210, conv: 31, rate: 14.8, budget: 90 },
  { name: "Feature Highlight",    status: "active",  reach: 410, conv: 27, rate: 6.6, budget: 70 },
];

const chartData = campaigns.map(c => ({ name: c.name.split(" ")[0], rate: c.rate }));

const statusColor: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  paused: "bg-amber-100 text-amber-700",
  ended:  "bg-gray-100 text-gray-600",
};

/**
 * CampaignPerformance component with responsive layout
 * Validates: Requirements 12.1, 12.2
 */
export function CampaignPerformance() {
  return (
    <Card>
      <CardHeader className="pb-2 p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-indigo-600" /> Campaign Performance
          </CardTitle>
          <Badge variant="outline" className="text-xs">5 active</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={chartData} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={(v: number) => `${v}%`} />
            <Bar dataKey="rate" name="Conv. Rate" fill="#6366f1" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>

        <div className="space-y-2">
          {campaigns.map(c => (
            <div key={c.name} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-medium truncate">{c.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <Badge className={`text-xs border-0 ${statusColor[c.status]}`}>{c.status}</Badge>
                    <span className="text-xs font-semibold text-indigo-600 flex items-center gap-0.5">
                      <TrendingUp className="h-3 w-3" />{c.rate}%
                    </span>
                  </div>
                </div>
                <Progress value={c.budget} className="h-1" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
