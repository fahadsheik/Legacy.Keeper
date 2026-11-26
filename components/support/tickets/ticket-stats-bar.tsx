"use client";

import { Card, CardContent } from "@/components/ui/card";
import { AlertOctagon, Clock, Ticket, UserX } from "lucide-react";
import type { Ticket as TicketType } from "./open-tickets-client";

export function TicketStatsBar({ tickets }: { tickets: TicketType[] }) {
  const breached   = tickets.filter(t => t.slaStatus === "breached").length;
  const atRisk     = tickets.filter(t => t.slaStatus === "at_risk").length;
  const unassigned = tickets.filter(t => !t.assignee).length;
  const critical   = tickets.filter(t => t.priority === "critical").length;

  const stats = [
    { label: "Total Open",   value: tickets.length, icon: Ticket,       bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "SLA Breached", value: breached,        icon: AlertOctagon, bg: "bg-red-50",    text: "text-red-600" },
    { label: "At Risk",      value: atRisk,          icon: Clock,        bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "Unassigned",   value: unassigned,      icon: UserX,        bg: "bg-orange-50", text: "text-orange-600" },
    { label: "Critical",     value: critical,        icon: AlertOctagon, bg: "bg-purple-50", text: "text-purple-600" },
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
