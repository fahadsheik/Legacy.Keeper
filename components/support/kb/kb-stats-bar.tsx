"use client";

import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, FileText, BookMarked, TrendingUp, Star } from "lucide-react";
import type { Solution } from "./common-solutions-client";

export function KbStatsBar({ solutions }: { solutions: Solution[] }) {
  const avgEff = solutions.length > 0
    ? Math.round(solutions.reduce((s, sol) => s + sol.effectiveness, 0) / solutions.length)
    : 0;
  const totalUses = solutions.reduce((s, sol) => s + sol.usageCount, 0);
  const highEff = solutions.filter(s => s.effectiveness >= 90).length;

  const stats = [
    { label: "Solutions",  value: 120,          icon: BookOpen,   bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "Templates",  value: 30,            icon: FileText,   bg: "bg-green-50",  text: "text-green-600" },
    { label: "Guides",     value: 15,            icon: BookMarked, bg: "bg-purple-50", text: "text-purple-600" },
    { label: "Avg Effectiveness", value: `${avgEff}%`, icon: Star, bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "Total Uses", value: totalUses,     icon: TrendingUp, bg: "bg-teal-50",   text: "text-teal-600" },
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
