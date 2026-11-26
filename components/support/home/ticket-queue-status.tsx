"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ticket, AlertOctagon, Clock, CheckCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const queueData = [
  { label: "Open",      count: 24, color: "#3b82f6", icon: Ticket,       bg: "bg-blue-50",   text: "text-blue-600" },
  { label: "Escalated", count: 5,  color: "#ef4444", icon: AlertOctagon, bg: "bg-red-50",    text: "text-red-600" },
  { label: "Pending",   count: 11, color: "#f59e0b", icon: Clock,        bg: "bg-amber-50",  text: "text-amber-600" },
  { label: "Resolved Today", count: 18, color: "#22c55e", icon: CheckCircle, bg: "bg-green-50", text: "text-green-600" },
];

const hourlyData = [
  { hour: "9am", tickets: 4 }, { hour: "10am", tickets: 7 }, { hour: "11am", tickets: 5 },
  { hour: "12pm", tickets: 3 }, { hour: "1pm", tickets: 6 }, { hour: "2pm", tickets: 8 },
  { hour: "3pm", tickets: 5 }, { hour: "4pm", tickets: 4 },
];

export function TicketQueueStatus() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Ticket className="h-4 w-4 text-blue-600" /> Ticket Queue
          </CardTitle>
          <Badge variant="outline" className="text-xs">Live</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {queueData.map(q => {
            const Icon = q.icon;
            return (
              <div key={q.label} className={`rounded-xl p-3 ${q.bg} flex items-center gap-3`}>
                <Icon className={`h-5 w-5 ${q.text} shrink-0`} />
                <div>
                  <p className={`text-2xl font-bold ${q.text}`}>{q.count}</p>
                  <p className="text-xs text-muted-foreground">{q.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-2">Tickets by hour (today)</p>
          <ResponsiveContainer width="100%" height={90}>
            <BarChart data={hourlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="tickets" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
