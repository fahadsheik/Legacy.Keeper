'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Clock, Star, Zap, Users, Percent, HeartHandshake } from 'lucide-react';

const kpis = [
  { label: 'Support SLA Met', value: '95%', change: '+2%', trend: 'up', icon: HeartHandshake, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Avg Resolution Time', value: '3.5 hrs', change: '-0.4h', trend: 'up', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'CSAT Score', value: '4.7 / 5', change: '+0.2', trend: 'up', icon: Star, color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: 'Ops Efficiency', value: '90%', change: '+5%', trend: 'up', icon: Zap, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Affiliate Conv. Rate', value: '28%', change: '+3%', trend: 'up', icon: Percent, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Total Team Members', value: '65', change: '+4', trend: 'up', icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
];

export function TeamKPIs() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {kpis.map((k) => {
        const Icon = k.icon;
        const isPositive = k.trend === 'up';
        return (
          <Card key={k.label}>
            <CardContent className="p-4">
              <div className={`inline-flex p-2 rounded-lg ${k.bg} mb-3`}>
                <Icon className={`h-4 w-4 ${k.color}`} />
              </div>
              <p className="text-xs text-muted-foreground leading-tight">{k.label}</p>
              <p className="text-xl font-bold mt-1">{k.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {isPositive
                  ? <TrendingUp className="h-3 w-3 text-green-500" />
                  : <TrendingDown className="h-3 w-3 text-red-500" />}
                <span className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>{k.change}</span>
                <span className="text-xs text-muted-foreground">MoM</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
