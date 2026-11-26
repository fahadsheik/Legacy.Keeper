"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertOctagon, Clock, User, ArrowRight } from "lucide-react";

interface PriorityTicket {
  id: string; subject: string; user: string; priority: "urgent" | "high" | "medium";
  waitTime: string; type: string; unread: boolean;
}

const tickets: PriorityTicket[] = [
  { id: "TKT-1042", subject: "Cannot access emergency vault after nominee setup", user: "Priya Sharma",   priority: "urgent", waitTime: "2h 15m", type: "Emergency Access", unread: true },
  { id: "TKT-1039", subject: "Payment failed but amount deducted",                user: "Rahul Verma",   priority: "urgent", waitTime: "3h 40m", type: "Billing",         unread: true },
  { id: "TKT-1035", subject: "Trustee invitation email not received",             user: "Ananya Patel",  priority: "high",   waitTime: "5h 10m", type: "Invitations",     unread: false },
  { id: "TKT-1031", subject: "Documents not uploading — file size error",         user: "Vikram Singh",  priority: "high",   waitTime: "6h 30m", type: "Documents",       unread: false },
  { id: "TKT-1028", subject: "Trial expired but payment not processed",           user: "Meera Nair",    priority: "high",   waitTime: "7h 05m", type: "Subscription",    unread: true },
];

const priorityConfig = {
  urgent: { badge: "bg-red-100 text-red-700",    dot: "bg-red-500" },
  high:   { badge: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
  medium: { badge: "bg-amber-100 text-amber-700",   dot: "bg-amber-400" },
};

export function PriorityItems() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-red-500" /> Priority Items — Immediate Attention
          </CardTitle>
          <Button variant="outline" size="sm" className="text-xs h-7">View All Tickets</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {tickets.map(t => {
            const cfg = priorityConfig[t.priority];
            return (
              <div key={t.id}
                className={`flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer ${t.unread ? "bg-blue-50/50 border-blue-100" : "bg-white"}`}>
                <div className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono text-muted-foreground">{t.id}</span>
                    <Badge className={`text-xs border-0 ${cfg.badge}`}>{t.priority}</Badge>
                    <Badge variant="outline" className="text-xs">{t.type}</Badge>
                    {t.unread && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                  </div>
                  <p className="text-sm font-medium text-gray-900 truncate">{t.subject}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <User className="h-3 w-3" />{t.user}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />Waiting {t.waitTime}
                    </span>
                  </div>
                </div>
                <Button size="sm" className="h-7 text-xs shrink-0 bg-[#0f4c75] hover:bg-[#0f4c75]/90">
                  Open <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
