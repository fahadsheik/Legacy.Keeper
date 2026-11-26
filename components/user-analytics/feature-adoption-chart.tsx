'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const features = [
  { name: 'Document Upload', adoption: 89, color: '#6366f1' },
  { name: 'Nominee Setup', adoption: 76, color: '#22c55e' },
  { name: 'Emergency Access', adoption: 67, color: '#f59e0b' },
  { name: 'Will Creation', adoption: 58, color: '#3b82f6' },
  { name: 'Insurance Vault', adoption: 52, color: '#8b5cf6' },
  { name: 'Digital Accounts', adoption: 44, color: '#ec4899' },
  { name: 'Business Plans', adoption: 38, color: '#14b8a6' },
  { name: 'Special Messages', adoption: 31, color: '#f97316' },
];

export function FeatureAdoptionChart() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Feature Adoption Rate</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={features} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={110} />
            <Tooltip formatter={(v: number) => `${v}%`} />
            <Bar dataKey="adoption" name="Adoption" radius={[0, 4, 4, 0]}>
              {features.map((f) => (
                <Cell key={f.name} fill={f.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
