"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import type { ResolvedTicket } from "./resolved-tickets-client";

const dailyData = [
  { day: "Apr 19", resolved: 3, avgCsat: 3.7, avgTime: 38 },
  { day: "Apr 20", resolved: 5, avgCsat: 4.2, avgTime: 42 },
  { day: "Apr 21", resolved: 4, avgCsat: 4.5, avgTime: 28 },
  { day: "Apr 22", resolved: 6, avgCsat: 3.8, avgTime: 55 },
  { day: "Apr 23", resolved: 5, avgCsat: 4.1, avgTime: 33 },
  { day: "Apr 24", resolved: 7, avgCsat: 4.6, avgTime: 30 },
  { day: "Apr 25", resolved: 4, avgCsat: 4.8, avgTime: 25 },
];

const issueBreakdown = [
  { issue: "Account Access", count: 3 },
  { issue: "Payment Failed", count: 2 },
  { issue: "Subscription",   count: 2 },
  { issue: "Nominee Setup",  count: 1 },
  { issue: "Will Document",  count: 1 },
  { issue: "Other",          count: 1 },
];

export function ResolutionTrends({ tickets }: { tickets: ResolvedTicket[] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Daily Resolution Volume & CSAT</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={dailyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 5]} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar yAxisId="left" dataKey="resolved" name="Resolved" fill="#bfdbfe" radius={[3, 3, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="avgCsat" name="Avg CSAT" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Issues Resolved by Type</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={issueBreakdown} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="issue" tick={{ fontSize: 9 }} width={90} />
              <Tooltip />
              <Bar dataKey="count" name="Count" fill="#0f4c75" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
