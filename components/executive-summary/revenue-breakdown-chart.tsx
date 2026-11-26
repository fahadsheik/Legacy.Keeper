'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const planData = [
  { name: 'Basic', value: 62000, users: 780, color: '#6366f1' },
  { name: 'Pro', value: 45000, users: 320, color: '#22c55e' },
  { name: 'Enterprise', value: 23000, users: 145, color: '#f59e0b' },
];

const monthlyBarData = [
  { month: 'Nov', Basic: 55000, Pro: 28000, Enterprise: 12000 },
  { month: 'Dec', Basic: 58000, Pro: 32000, Enterprise: 12000 },
  { month: 'Jan', Basic: 60000, Pro: 35000, Enterprise: 13000 },
  { month: 'Feb', Basic: 61000, Pro: 38000, Enterprise: 13000 },
  { month: 'Mar', Basic: 62000, Pro: 42000, Enterprise: 16000 },
  { month: 'Apr', Basic: 62000, Pro: 45000, Enterprise: 23000 },
];

const formatRevenue = (v: number) => `₹${(v / 1000).toFixed(0)}K`;

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

interface Props { timePeriod: string; }

export function RevenueBreakdownChart({ timePeriod }: Props) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Revenue Breakdown by Plan</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="bar">
          <TabsList className="mb-4 h-8">
            <TabsTrigger value="bar" className="text-xs">Stacked Bar</TabsTrigger>
            <TabsTrigger value="pie" className="text-xs">Pie Chart</TabsTrigger>
          </TabsList>

          <TabsContent value="bar">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyBarData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatRevenue} tick={{ fontSize: 11 }} width={50} />
                <Tooltip formatter={(v: number) => formatRevenue(v)} />
                <Legend />
                <Bar dataKey="Basic" stackId="a" fill="#6366f1" />
                <Bar dataKey="Pro" stackId="a" fill="#22c55e" />
                <Bar dataKey="Enterprise" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="pie">
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="60%" height={240}>
                <PieChart>
                  <Pie
                    data={planData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomLabel}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {planData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatRevenue(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {planData.map((plan) => (
                  <div key={plan.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plan.color }} />
                      <span className="text-sm font-medium">{plan.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{formatRevenue(plan.value)}</p>
                      <p className="text-xs text-muted-foreground">{plan.users} users</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
