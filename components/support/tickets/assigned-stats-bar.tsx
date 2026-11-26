"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Clock, MessageSquare, AlertOctagon, CheckCircle2, Hourglass } from "lucide-react";
import type { AssignedTicket } from "./assigned-tickets-client";

export function AssignedStatsBar({ tickets }: { tickets: AssignedTicket[] }) {
  const breached       = tickets.filter(t => t.slaMinutes < 0).length;
  const awaitingReply  = tickets.filter(t => t.status === "awaiting_response").length;
  const inProgress     = tickets.filter(t => t.status === "in_progress").length;
  const pendingInfo    = tickets.filter(t => t.status === "pending_info").length;
  const dueIn1h        = tickets.filter(t => t.responseDeadlineMinutes >= 0 && t.responseDeadlineMinutes <= 60).length;

  const stats = [
    { label: "Total Assigned",    value: tickets.length, icon: MessageSquare, bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "SLA Breached",      value: breached,       icon: AlertOctagon,  bg: "bg-red-50",    text: "text-red-600" },
    { label: "Awaiting Response", value: awaitingReply,  icon: Clock,         bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "In Progress",       value: inProgress,     icon: CheckCircle2,  bg: "bg-green-50",  text: "text-green-600" },
    { label: "Due in 1 Hour",     value: dueIn1h,        icon: Hourglass,     bg: "bg-orange-50", text: "text-orange-600" },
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
