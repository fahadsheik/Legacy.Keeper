"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Library, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import type { Material } from "./marketing-materials-client";

export function MaterialsStatsBar({ materials }: { materials: Material[] }) {
  const approved  = materials.filter(m => m.status === "Approved").length;
  const pending   = materials.filter(m => m.status === "Pending Review").length;
  const totalDl   = materials.reduce((s, m) => s + m.downloads, 0);
  const avgConv   = (materials.filter(m => m.conversionRate > 0).reduce((s, m) => s + m.conversionRate, 0) / materials.filter(m => m.conversionRate > 0).length).toFixed(1);

  const stats = [
    { label: "Total Materials",  value: materials.length, icon: Library,      bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "Approved",         value: approved,         icon: CheckCircle2, bg: "bg-green-50",  text: "text-green-600" },
    { label: "Pending Review",   value: pending,          icon: Clock,        bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "Total Downloads",  value: totalDl,          icon: TrendingUp,   bg: "bg-purple-50", text: "text-purple-600" },
    { label: "Avg Conv. Rate",   value: `${avgConv}%`,    icon: TrendingUp,   bg: "bg-teal-50",   text: "text-teal-600" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {stats.map(s => {
        const Icon = s.icon;
        return (
          <Card key={s.label}>
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><Icon className={`h-4 w-4 ${s.text}`} /></div>
              <div>
                <p className={`text-xl font-bold ${s.text}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
