'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Target, Zap } from 'lucide-react';

interface Insight {
  type: 'positive' | 'negative' | 'warning' | 'opportunity';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  metric?: string;
}

const insights: Insight[] = [
  {
    type: 'positive',
    title: 'Strong ARR Growth',
    description: 'Annual Recurring Revenue grew 12% YoY, reaching ₹15.6L. Enterprise plan adoption is accelerating, contributing to higher ARPU.',
    impact: 'high',
    metric: '+12% YoY',
  },
  {
    type: 'positive',
    title: 'User Base Expansion',
    description: 'Total users grew 25% YoY to 1,245. New signups are up 30% YoY, indicating strong top-of-funnel performance.',
    impact: 'high',
    metric: '+25% YoY',
  },
  {
    type: 'negative',
    title: 'Trial Conversion Declining',
    description: 'Active trials dropped 3% MoM. Conversion rate from trial to paid remains at 6.7%, suggesting onboarding friction.',
    impact: 'medium',
    metric: '-3% MoM',
  },
  {
    type: 'warning',
    title: 'ARPU Compression',
    description: 'Average Revenue Per User declined 3% MoM and 10% YoY. Growth in lower-tier plans is diluting overall ARPU.',
    impact: 'medium',
    metric: '-10% YoY',
  },
  {
    type: 'opportunity',
    title: 'Enterprise Upsell Potential',
    description: 'Enterprise plan revenue grew 44% in the last quarter. Targeting Pro users with enterprise features could unlock ₹3-5L additional ARR.',
    impact: 'high',
    metric: '₹3-5L potential',
  },
  {
    type: 'positive',
    title: 'Churn Rate Improving',
    description: 'Churn rate dropped to 2.1%, down 0.3% MoM. Net Revenue Retention at 108% indicates strong expansion revenue.',
    impact: 'high',
    metric: '2.1% churn',
  },
];

const typeConfig = {
  positive: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-700' },
  negative: { icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-700' },
  warning: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', badge: 'bg-amber-100 text-amber-700' },
  opportunity: { icon: Zap, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200', badge: 'bg-blue-100 text-blue-700' },
};

const impactColors = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-gray-100 text-gray-600',
};

interface Props { timePeriod: string; }

export function StrategicInsights({ timePeriod }: Props) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-4 w-4 text-indigo-600" />
            Strategic Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight) => {
              const config = typeConfig[insight.type];
              const Icon = config.icon;
              return (
                <div key={insight.title} className={`rounded-lg border p-4 ${config.bg}`}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${config.color} flex-shrink-0 mt-0.5`} />
                      <span className="font-semibold text-sm">{insight.title}</span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {insight.metric && (
                        <Badge className={`text-xs ${config.badge} border-0`}>{insight.metric}</Badge>
                      )}
                      <Badge className={`text-xs ${impactColors[insight.impact]} border-0 capitalize`}>
                        {insight.impact}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{insight.description}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-600" />
            Key Priorities for Next Quarter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3">
            {[
              { priority: 'Improve trial-to-paid conversion', target: 'Target: 9% conversion rate', status: 'In Progress' },
              { priority: 'Launch enterprise onboarding program', target: 'Target: 20 new enterprise accounts', status: 'Planned' },
              { priority: 'Reduce ARPU dilution via plan restructuring', target: 'Target: +8% ARPU growth', status: 'Planned' },
              { priority: 'Maintain churn below 2%', target: 'Target: 1.8% churn rate', status: 'On Track' },
            ].map((item, i) => (
              <li key={i} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/40">
                <div className="flex items-center gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{item.priority}</p>
                    <p className="text-xs text-muted-foreground">{item.target}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs flex-shrink-0">{item.status}</Badge>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
