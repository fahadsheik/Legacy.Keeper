"use client";

import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Star, Clock, TrendingUp, RotateCcw } from "lucide-react";
import type { ResolvedTicket } from "./resolved-tickets-client";

export function ResolvedStatsBar({ tickets }: { tickets: ResolvedTicket[] }) {
  const rated = tickets.filter(t => t.csat !== null);
  const avgCsat = rated.length > 0
    ? (rated.reduce((s, t) => s + (t.csat ?? 0), 0) / rated.length).toFixed(1)
    : "—";
  const avgResTime = tickets.length > 0
    ? Math.round(tickets.reduce((s, t) => s + t.resolutionTimeMinutes, 0) / tickets.length)
    : 0;
  const fiveStars = tickets.filter(t => t.csat === 5).length;
  const reopened  = tickets.filter(t => t.reopened).length;

  const stats = [
    { label: "Total Resolved",    value: tickets.length,          icon: CheckCircle2, bg: "bg-green-50",  text: "text-green-600",  suffix: "" },
    { label: "Avg CSAT Score",    value: avgCsat,                 icon: Star,         bg: "bg-amber-50",  text: "text-amber-600",  suffix: "/5" },
    { label: "Avg Resolution",    value: `${avgResTime}m`,        icon: Clock,        bg: "bg-blue-50",   text: "text-blue-600",   suffix: "" },
    { label: "5-Star Ratings",    value: fiveStars,               icon: TrendingUp,   bg: "bg-purple-50", text: "text-purple-600", suffix: "" },
    { label: "Reopened",          value: reopened,                icon: RotateCcw,    bg: "bg-orange-50", text: "text-orange-600", suffix: "" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {stats.map(s => {
        const Icon = s.icon;
        return (
          <Card key={s.label}>
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <Icon className={`h-4 w-4 ${s.text}`} />
              </div>
              <div>
                <p className={`text-xl font-bold ${s.text}`}>{s.value}{s.suffix}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
