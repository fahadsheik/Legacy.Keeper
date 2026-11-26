'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Users, UserCheck, UserX, Clock, Repeat, Star } from 'lucide-react';

const kpis = [
  { label: 'Total Active Users', value: '1,000', change: '+8%', trend: 'up', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Avg Retention Rate', value: '91%', change: '+2%', trend: 'up', icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Churn Risk Users', value: '52', change: '-5%', trend: 'down-good', icon: UserX, color: 'text-red-600', bg: 'bg-red-50' },
  { label: 'Avg Session Duration', value: '8.4 min', change: '+12%', trend: 'up', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'DAU / MAU Ratio', value: '34%', change: '+3%', trend: 'up', icon: Repeat, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Feature Adoption', value: '67%', change: '+9%', trend: 'up', icon: Star, color: 'text-amber-600', bg: 'bg-amber-50' },
];

export function UserAnalyticsKPIs() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {kpis.map((k) => {
        const Icon = k.icon;
        const isPositive = k.trend === 'up' || k.trend === 'down-good';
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
