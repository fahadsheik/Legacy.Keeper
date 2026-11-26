"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search, UserPlus, RefreshCw, Mail, ShieldAlert,
  FileText, Zap, Clock,
} from "lucide-react";
import { useState } from "react";

const tools = [
  { label: "User Lookup",        icon: Search,     color: "bg-blue-50 text-blue-600",   href: "/support/users/lookup" },
  { label: "Create Ticket",      icon: UserPlus,   color: "bg-green-50 text-green-600", href: "/support/tickets/open" },
  { label: "Reset Password",     icon: RefreshCw,  color: "bg-amber-50 text-amber-600", href: "/support/users/actions" },
  { label: "Send Email",         icon: Mail,       color: "bg-purple-50 text-purple-600",href: "/support/users/actions" },
  { label: "Emergency Queue",    icon: ShieldAlert,color: "bg-red-50 text-red-600",     href: "/support/emergency/queue" },
  { label: "Templates",          icon: FileText,   color: "bg-indigo-50 text-indigo-600",href: "/support/kb/templates" },
  { label: "Quick Actions",      icon: Zap,        color: "bg-teal-50 text-teal-600",   href: "/support/users/actions" },
  { label: "SLA Timer",          icon: Clock,      color: "bg-orange-50 text-orange-600",href: "/support/reports/me" },
];

export function QuickTools() {
  const [search, setSearch] = useState("");

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Zap className="h-4 w-4 text-teal-600" /> Quick Tools
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search user by email or ID…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="grid grid-cols-4 gap-2">
          {tools.map(t => {
            const Icon = t.icon;
            return (
              <a key={t.label} href={t.href}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl border hover:shadow-sm transition-all cursor-pointer group">
                <div className={`p-2 rounded-lg ${t.color} group-hover:scale-110 transition-transform`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-xs text-center text-gray-600 leading-tight">{t.label}</span>
              </a>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
