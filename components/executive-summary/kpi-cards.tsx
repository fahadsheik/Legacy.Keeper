'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Users, IndianRupee, Activity, Target } from 'lucide-react';

interface Props {
  timePeriod: string;
}

const kpis = [
  {
    label: 'Annual Recurring Revenue',
    value: '₹15,60,000',
    change: '+12%',
    changeLabel: 'YoY',
    trend: 'up',
    icon: IndianRupee,
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  {
    label: 'Total Users',
    value: '1,245',
    change: '+25%',
    changeLabel: 'YoY',
    trend: 'up',
    icon: Users,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    label: 'Monthly Revenue',
    value: '₹1,30,000',
    change: '+4%',
    changeLabel: 'MoM',
    trend: 'up',
    icon: Activity,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
  {
    label: 'Conversion Rate',
    value: '6.7%',
    change: '+0.4%',
    changeLabel: 'MoM',
    trend: 'up',
    icon: Target,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  {
    label: 'Churn Rate',
    value: '2.1%',
    change: '-0.3%',
    changeLabel: 'MoM',
    trend: 'down-good',
    icon: TrendingDown,
    color: 'text-teal-600',
    bg: 'bg-teal-50',
  },
  {
    label: 'Active Trials',
    value: '83',
    change: '-3%',
    changeLabel: 'MoM',
    trend: 'down',
    icon: TrendingDown,
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
];

export function KPICards({ timePeriod }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        const isPositive = kpi.trend === 'up' || kpi.trend === 'down-good';
        return (
          <Card key={kpi.label} className="relative overflow-hidden">
            <CardContent className="p-4">
              <div className={`inline-flex p-2 rounded-lg ${kpi.bg} mb-3`}>
                <Icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
              <p className="text-xs text-muted-foreground leading-tight">{kpi.label}</p>
              <p className="text-xl font-bold mt-1">{kpi.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {isPositive ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {kpi.change}
                </span>
                <span className="text-xs text-muted-foreground">{kpi.changeLabel}</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
