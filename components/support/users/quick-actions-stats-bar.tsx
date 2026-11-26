"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Zap, CheckCircle2, XCircle, Clock, TrendingUp } from "lucide-react";
import type { ActionLog } from "./quick-actions-client";

interface Props { logs: ActionLog[]; freqMap: Record<string, number>; }

export function QuickActionsStatsBar({ logs, freqMap }: Props) {
  const today = new Date().toDateString();
  const todayLogs = logs.filter(l => new Date(l.timestamp).toDateString() === today);
  const success = logs.filter(l => l.status === "success").length;
  const failed  = logs.filter(l => l.status === "failed").length;
  const topAction = Object.entries(freqMap).sort((a, b) => b[1] - a[1])[0];

  const stats = [
    { label: "Actions Today",    value: todayLogs.length,              icon: Zap,         bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "Total Logged",     value: logs.length,                   icon: TrendingUp,  bg: "bg-indigo-50", text: "text-indigo-600" },
    { label: "Successful",       value: success,                       icon: CheckCircle2,bg: "bg-green-50",  text: "text-green-600" },
    { label: "Failed",           value: failed,                        icon: XCircle,     bg: "bg-red-50",    text: "text-red-600" },
    { label: "Most Used Today",  value: topAction ? topAction[0].split(" ")[0] : "—", icon: Clock, bg: "bg-amber-50", text: "text-amber-600", isText: true },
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
                <p className={`text-lg font-bold ${s.text} truncate`}>{s.value}</p>
                <p className="text-xs text-muted-foreground leading-tight">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
