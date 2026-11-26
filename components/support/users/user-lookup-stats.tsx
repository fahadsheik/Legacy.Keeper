"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Users, Search, Zap, Clock } from "lucide-react";
import type { UserRecord } from "./user-lookup-client";

export function UserLookupStats({ users }: { users: UserRecord[] }) {
  const active   = users.filter(u => u.status === "active").length;
  const withOpen = users.filter(u => u.openTickets > 0).length;

  const stats = [
    { label: "Users Searched",      value: users.length,         icon: Search, bg: "bg-blue-50",   text: "text-blue-600" },
    { label: "Active Users",         value: active,               icon: Users,  bg: "bg-green-50",  text: "text-green-600" },
    { label: "Most Used Action",     value: "Reset Password",     icon: Zap,    bg: "bg-purple-50", text: "text-purple-600", isText: true },
    { label: "Avg Res. Time",        value: "12m",                icon: Clock,  bg: "bg-amber-50",  text: "text-amber-600", isText: true },
    { label: "Users with Open Tickets", value: withOpen,          icon: Users,  bg: "bg-orange-50", text: "text-orange-600" },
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
