'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { month: 'Nov', enterprise: 97, pro: 93, basic: 88, trial: 42 },
  { month: 'Dec', enterprise: 96, pro: 92, basic: 87, trial: 38 },
  { month: 'Jan', enterprise: 97, pro: 93, basic: 89, trial: 45 },
  { month: 'Feb', enterprise: 98, pro: 94, basic: 90, trial: 40 },
  { month: 'Mar', enterprise: 97, pro: 93, basic: 91, trial: 43 },
  { month: 'Apr', enterprise: 98, pro: 95, basic: 91, trial: 47 },
];

export function RetentionChart() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Retention Rate by Plan</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <defs>
              {[
                { id: 'enterprise', color: '#f59e0b' },
                { id: 'pro', color: '#6366f1' },
                { id: 'basic', color: '#22c55e' },
                { id: 'trial', color: '#94a3b8' },
              ].map(({ id, color }) => (
                <linearGradient key={id} id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis domain={[30, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11 }} width={40} />
            <Tooltip formatter={(v: number) => `${v}%`} />
            <Legend />
            <Area type="monotone" dataKey="enterprise" name="Enterprise" stroke="#f59e0b" fill="url(#grad-enterprise)" strokeWidth={2} />
            <Area type="monotone" dataKey="pro" name="Pro" stroke="#6366f1" fill="url(#grad-pro)" strokeWidth={2} />
            <Area type="monotone" dataKey="basic" name="Basic" stroke="#22c55e" fill="url(#grad-basic)" strokeWidth={2} />
            <Area type="monotone" dataKey="trial" name="Trial" stroke="#94a3b8" fill="url(#grad-trial)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
