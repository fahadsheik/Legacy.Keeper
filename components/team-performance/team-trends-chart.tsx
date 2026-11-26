'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const monthlyData = [
  { period: 'Nov', support: 91, operations: 84, affiliate: 22 },
  { period: 'Dec', support: 92, operations: 86, affiliate: 24 },
  { period: 'Jan', support: 93, operations: 87, affiliate: 25 },
  { period: 'Feb', support: 94, operations: 88, affiliate: 26 },
  { period: 'Mar', support: 94, operations: 89, affiliate: 27 },
  { period: 'Apr', support: 95, operations: 90, affiliate: 28 },
];

const weeklyData = [
  { period: 'W1', support: 93, operations: 88, affiliate: 26 },
  { period: 'W2', support: 94, operations: 89, affiliate: 27 },
  { period: 'W3', support: 95, operations: 90, affiliate: 28 },
  { period: 'W4', support: 95, operations: 91, affiliate: 29 },
];

const quarterlyData = [
  { period: 'Q1 FY24', support: 88, operations: 80, affiliate: 18 },
  { period: 'Q2 FY24', support: 90, operations: 83, affiliate: 22 },
  { period: 'Q3 FY24', support: 92, operations: 86, affiliate: 25 },
  { period: 'Q4 FY24', support: 95, operations: 90, affiliate: 28 },
];

const csatData = [
  { period: 'Nov', csat: 4.3, tickets: 280 },
  { period: 'Dec', csat: 4.4, tickets: 310 },
  { period: 'Jan', csat: 4.5, tickets: 295 },
  { period: 'Feb', csat: 4.6, tickets: 320 },
  { period: 'Mar', csat: 4.6, tickets: 340 },
  { period: 'Apr', csat: 4.7, tickets: 355 },
];

const dataMap: Record<string, typeof monthlyData> = { weekly: weeklyData, monthly: monthlyData, quarterly: quarterlyData };

interface Props { timePeriod: string; teamFilter: string; }

export function TeamTrendsChart({ timePeriod, teamFilter }: Props) {
  const data = dataMap[timePeriod] ?? monthlyData;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Efficiency Trends by Team</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11 }} width={40} />
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Legend />
              {(teamFilter === 'all' || teamFilter === 'support') && (
                <Line type="monotone" dataKey="support" name="Support" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
              )}
              {(teamFilter === 'all' || teamFilter === 'operations') && (
                <Line type="monotone" dataKey="operations" name="Operations" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
              )}
              {(teamFilter === 'all' || teamFilter === 'affiliate') && (
                <Line type="monotone" dataKey="affiliate" name="Affiliate Conv." stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Support CSAT & Ticket Volume</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={csatData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left" domain={[0, 500]} tick={{ fontSize: 11 }} width={40} />
              <YAxis yAxisId="right" orientation="right" domain={[4, 5]} tickFormatter={v => v.toFixed(1)} tick={{ fontSize: 11 }} width={35} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="tickets" name="Tickets" fill="#bfdbfe" radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="csat" name="CSAT" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
