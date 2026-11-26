"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Clock, AlertOctagon, CheckCircle2, XCircle, Info } from "lucide-react";
import type { VerificationRequest } from "./verification-queue-client";

export function VerificationStatsBar({ requests }: { requests: VerificationRequest[] }) {
  const pending      = requests.filter(r => r.status === "pending").length;
  const urgent       = requests.filter(r => r.priority === "urgent" && r.status === "pending").length;
  const approved     = requests.filter(r => r.status === "approved").length;
  const denied       = requests.filter(r => r.status === "denied").length;
  const infoReq      = requests.filter(r => r.status === "info_requested").length;

  const stats = [
    { label: "Pending",         value: pending,  icon: Clock,        bg: "bg-amber-50",  text: "text-amber-600" },
    { label: "Urgent",          value: urgent,   icon: AlertOctagon, bg: "bg-red-50",    text: "text-red-600" },
    { label: "Avg Approval",    value: "18m",    icon: Clock,        bg: "bg-blue-50",   text: "text-blue-600", isText: true },
    { label: "Approved",        value: approved, icon: CheckCircle2, bg: "bg-green-50",  text: "text-green-600" },
    { label: "Info Requested",  value: infoReq,  icon: Info,         bg: "bg-purple-50", text: "text-purple-600" },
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
