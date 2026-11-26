'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const monthlyData = [
  { period: 'Nov', revenue: 95000, users: 920, trials: 72 },
  { period: 'Dec', revenue: 102000, users: 980, trials: 78 },
  { period: 'Jan', revenue: 108000, users: 1050, trials: 85 },
  { period: 'Feb', revenue: 112000, users: 1100, trials: 80 },
  { period: 'Mar', revenue: 120000, users: 1160, trials: 88 },
  { period: 'Apr', revenue: 130000, users: 1245, trials: 83 },
];

const quarterlyData = [
  { period: 'Q1 FY24', revenue: 280000, users: 850, trials: 65 },
  { period: 'Q2 FY24', revenue: 320000, users: 950, trials: 72 },
  { period: 'Q3 FY24', revenue: 360000, users: 1080, trials: 80 },
  { period: 'Q4 FY24', revenue: 390000, users: 1245, trials: 83 },
];

const yearlyData = [
  { period: 'FY21', revenue: 480000, users: 420, trials: 40 },
  { period: 'FY22', revenue: 720000, users: 650, trials: 55 },
  { period: 'FY23', revenue: 1050000, users: 920, trials: 70 },
  { period: 'FY24', revenue: 1560000, users: 1245, trials: 83 },
];

const weeklyData = [
  { period: 'W1', revenue: 28000, users: 1180, trials: 80 },
  { period: 'W2', revenue: 30000, users: 1200, trials: 82 },
  { period: 'W3', revenue: 32000, users: 1220, trials: 79 },
  { period: 'W4', revenue: 34000, users: 1245, trials: 83 },
  { period: 'W5', revenue: 36000, users: 1260, trials: 85 },
];

const dataMap = { weekly: weeklyData, monthly: monthlyData, quarterly: quarterlyData, yearly: yearlyData };

const formatRevenue = (v: number) => `₹${(v / 1000).toFixed(0)}K`;

interface Props { timePeriod: 'weekly' | 'monthly' | 'quarterly' | 'yearly'; }

export function GrowthTrendsChart({ timePeriod }: Props) {
  const data = dataMap[timePeriod];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Growth Trends</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="period" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" tickFormatter={formatRevenue} tick={{ fontSize: 11 }} width={55} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} width={40} />
            <Tooltip
              formatter={(value: number, name: string) => {
                if (name === 'Revenue') return [formatRevenue(value), name];
                return [value, name];
              }}
            />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
            <Line yAxisId="right" type="monotone" dataKey="users" name="Users" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
            <Line yAxisId="right" type="monotone" dataKey="trials" name="Trials" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
