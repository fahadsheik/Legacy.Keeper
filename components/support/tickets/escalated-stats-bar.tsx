"use client";

import { Card, CardContent } from "@/components/ui/card";
import { AlertOctagon, Clock, ShieldAlert, UserCheck, CheckCircle2 } from "lucide-react";
import type { EscalatedTicket } from "./escalated-tickets-client";

export function EscalatedStatsBar({ tickets }: { tickets: EscalatedTicket[] }) {
  const critical     = tickets.filter(t => t.priority === "critical" && t.status !== "resolved").length;
  const avgWait      = tickets.length > 0 ? Math.round(tickets.reduce((s, t) => s + t.waitingHours, 0) / tickets.length) : 0;
  const pendingMgr   = tickets.filter(t => t.status === "pending_manager").length;
  const underReview  = tickets.filter(t => t.status === "under_review").length;
  const resolved     = tickets.filter(t => t.status === "resolved").length;

  const stats = [
    { label: "Critical Escalations", value: critical,    icon: AlertOctagon, bg: "bg-red-50",    text: "text-red-600" },
    { label: "Avg Wait (hrs)",        value: `${avgWait}h`, icon: Clock,      bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "Pending Manager",       value: pendingMgr, icon: ShieldAlert,  bg: "bg-purple-50", text: "text-purple-600" },
    { label: "Under Review",          value: underReview,icon: UserCheck,    bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "Resolved",              value: resolved,   icon: CheckCircle2, bg: "bg-green-50",  text: "text-green-600" },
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
