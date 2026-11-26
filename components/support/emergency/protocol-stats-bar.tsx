"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ShieldAlert, AlertOctagon, Clock, FileText, Bell } from "lucide-react";
import type { Protocol } from "./escalation-protocols-client";

export function ProtocolStatsBar({ protocols }: { protocols: Protocol[] }) {
  const critical    = protocols.filter(p => p.severity === "critical").length;
  const timeSens    = protocols.filter(p => p.timeSensitive).length;
  const avgSla      = Math.round(protocols.reduce((s, p) => s + p.slaMinutes, 0) / protocols.length);

  const stats = [
    { label: "Total Protocols",   value: protocols.length, icon: FileText,    bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "Critical",          value: critical,         icon: AlertOctagon, bg: "bg-red-50",    text: "text-red-600" },
    { label: "Time-Sensitive",    value: timeSens,         icon: Clock,        bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "Avg SLA (min)",     value: `${avgSla}m`,     icon: ShieldAlert,  bg: "bg-purple-50", text: "text-purple-600" },
    { label: "Stakeholders",      value: protocols.reduce((s, p) => s + p.stakeholders.length, 0), icon: Bell, bg: "bg-green-50", text: "text-green-600" },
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
