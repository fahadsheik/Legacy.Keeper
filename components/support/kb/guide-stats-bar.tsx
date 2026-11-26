"use client";

import { Card, CardContent } from "@/components/ui/card";
import { BookMarked, TrendingUp, Share2, HelpCircle, Wrench } from "lucide-react";
import type { FeatureGuide } from "./feature-guides-client";

export function GuideStatsBar({ guides }: { guides: FeatureGuide[] }) {
  const totalUses  = guides.reduce((s, g) => s + g.usageCount, 0);
  const totalFaqs  = guides.reduce((s, g) => s + g.faqs.length, 0);
  const totalSteps = guides.reduce((s, g) => s + g.steps.length, 0);

  const stats = [
    { label: "Total Guides",   value: guides.length, icon: BookMarked, bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "Total Shares",   value: totalUses,     icon: Share2,     bg: "bg-green-50",  text: "text-green-600" },
    { label: "Total FAQs",     value: totalFaqs,     icon: HelpCircle, bg: "bg-purple-50", text: "text-purple-600" },
    { label: "Total Steps",    value: totalSteps,    icon: Wrench,     bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "Most Shared",    value: "Upload Docs", icon: TrendingUp, bg: "bg-teal-50",   text: "text-teal-600", isText: true },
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
              <div className="min-w-0">
                <p className={`text-xl font-bold ${s.text} truncate`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
