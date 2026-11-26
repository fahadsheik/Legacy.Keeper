"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { Badge } from "@/components/ui/badge";

const data = [
  { month: "Nov", organic: 42, affiliate: 18, paid_ads: 12 },
  { month: "Dec", organic: 48, affiliate: 22, paid_ads: 15 },
  { month: "Jan", organic: 55, affiliate: 25, paid_ads: 18 },
  { month: "Feb", organic: 52, affiliate: 28, paid_ads: 20 },
  { month: "Mar", organic: 61, affiliate: 32, paid_ads: 22 },
  { month: "Apr", organic: 68, affiliate: 38, paid_ads: 26 },
];

const channels = [
  { key: "organic",   label: "Organic",   color: "#6366f1", pct: "51%" },
  { key: "affiliate", label: "Affiliate", color: "#22c55e", pct: "29%" },
  { key: "paid_ads",  label: "Paid Ads",  color: "#f59e0b", pct: "20%" },
];

/**
 * AcquisitionMetrics component displaying user acquisition chart
 * Validates: Requirements 12.1, 12.2
 */
export function AcquisitionMetrics() {
  return (
    <Card>
      <CardHeader className="pb-2 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <CardTitle className="text-base sm:text-lg">User Acquisition</CardTitle>
          <div className="flex flex-wrap gap-1">
            {channels.map(c => (
              <Badge key={c.key} variant="outline" className="text-xs">{c.label}: {c.pct}</Badge>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              {channels.map(c => (
                <linearGradient key={c.key} id={`grad-${c.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={c.color} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={c.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} width={30} />
            <Tooltip />
            <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
            {channels.map(c => (
              <Area
                key={c.key}
                type="monotone"
                dataKey={c.key}
                name={c.label}
                stroke={c.color}
                fill={`url(#grad-${c.key})`}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
