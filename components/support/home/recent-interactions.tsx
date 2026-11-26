"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, CheckCircle, Clock, ArrowUpRight } from "lucide-react";

interface Interaction {
  id: string; user: string; subject: string;
  status: "resolved" | "replied" | "waiting" | "escalated";
  time: string; channel: "email" | "chat" | "phone";
}

const interactions: Interaction[] = [
  { id: "TKT-1041", user: "Aditya Joshi",    subject: "Will document not saving",          status: "resolved",  time: "12 min ago", channel: "chat" },
  { id: "TKT-1040", user: "Kavya Iyer",      subject: "Nominee email bouncing",            status: "replied",   time: "28 min ago", channel: "email" },
  { id: "TKT-1038", user: "Rohan Das",       subject: "Insurance vault access issue",      status: "waiting",   time: "45 min ago", channel: "email" },
  { id: "TKT-1036", user: "Sneha Kulkarni",  subject: "Cannot add second trustee",         status: "resolved",  time: "1h ago",     channel: "chat" },
  { id: "TKT-1034", user: "Arjun Reddy",     subject: "Trial extension request",           status: "escalated", time: "2h ago",     channel: "phone" },
  { id: "TKT-1030", user: "Divya Sharma",    subject: "Health records not syncing",        status: "replied",   time: "3h ago",     channel: "email" },
];

const statusConfig = {
  resolved:  { badge: "bg-green-100 text-green-700",  icon: CheckCircle },
  replied:   { badge: "bg-blue-100 text-blue-700",    icon: MessageSquare },
  waiting:   { badge: "bg-amber-100 text-amber-700",  icon: Clock },
  escalated: { badge: "bg-red-100 text-red-700",      icon: ArrowUpRight },
};

const channelEmoji: Record<string, string> = { email: "✉️", chat: "💬", phone: "📞" };

export function RecentInteractions() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-blue-600" /> Recent Interactions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {interactions.map(i => {
            const cfg = statusConfig[i.status];
            const StatusIcon = cfg.icon;
            return (
              <div key={i.id}
                className="flex items-start gap-3 p-2.5 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer">
                <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                  {i.user[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-gray-900 truncate">{i.user}</span>
                    <span className="text-xs text-muted-foreground shrink-0">{i.time}</span>
                  </div>
                  <p className="text-xs text-gray-600 truncate mt-0.5">{i.subject}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`text-xs border-0 flex items-center gap-1 ${cfg.badge}`}>
                      <StatusIcon className="h-3 w-3" />{i.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{channelEmoji[i.channel]} {i.channel}</span>
                    <span className="text-xs font-mono text-muted-foreground ml-auto">{i.id}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
