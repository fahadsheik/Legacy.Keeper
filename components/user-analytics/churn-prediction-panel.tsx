'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, TrendingDown, Mail, Phone, Zap } from 'lucide-react';

interface Props { planFilter: string; }

const atRiskUsers = [
  { id: 'U009', name: 'Sneha Kulkarni', plan: 'basic', churnProb: 90, lastActive: '29 days ago', signals: ['No login 29d', 'Only 1 feature used', 'No nominee added'] },
  { id: 'U006', name: 'Arjun Reddy', plan: 'trial', churnProb: 81, lastActive: '8 days ago', signals: ['Trial expiring soon', 'Low engagement', 'No document uploaded'] },
  { id: 'U003', name: 'Ananya Patel', plan: 'trial', churnProb: 72, lastActive: '3 days ago', signals: ['Trial user', 'Low feature adoption', 'No payment method'] },
  { id: 'U005', name: 'Meera Nair', plan: 'basic', churnProb: 38, lastActive: '6 days ago', signals: ['Declining sessions', 'Support ticket open'] },
  { id: 'U002', name: 'Rahul Verma', plan: 'basic', churnProb: 25, lastActive: '1 day ago', signals: ['Reduced login frequency'] },
];

const radarData = [
  { factor: 'Login Freq', value: 72 },
  { factor: 'Feature Use', value: 67 },
  { factor: 'Doc Uploads', value: 58 },
  { factor: 'Nominee Setup', value: 76 },
  { factor: 'Support Tickets', value: 45 },
  { factor: 'Plan Tenure', value: 83 },
];

const churnColor = (p: number) => p >= 70 ? 'text-red-600' : p >= 40 ? 'text-amber-600' : 'text-green-600';
const churnBg = (p: number) => p >= 70 ? 'bg-red-50 border-red-200' : p >= 40 ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200';
const churnBadge = (p: number) => p >= 70 ? 'bg-red-100 text-red-700' : p >= 40 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700';
const churnLabel = (p: number) => p >= 70 ? 'High Risk' : p >= 40 ? 'Medium Risk' : 'Low Risk';

export function ChurnPredictionPanel({ planFilter }: Props) {
  const filtered = atRiskUsers.filter(u => planFilter === 'all' || u.plan === planFilter);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'High Risk Users', value: '52', sub: 'Churn prob > 70%', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Medium Risk Users', value: '118', sub: 'Churn prob 40–70%', icon: TrendingDown, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Revenue at Risk', value: '₹2.4L', sub: 'If high-risk users churn', icon: Zap, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(item => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-lg ${item.bg}`}>
                  <Icon className={`h-5 w-5 ${item.color}`} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* At-risk users list */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">At-Risk Users</CardTitle>
            <CardDescription>Sorted by churn probability — take action now</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {filtered.map(u => (
              <div key={u.id} className={`rounded-lg border p-3 ${churnBg(u.churnProb)}`}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{u.name}</span>
                      <Badge className={`text-xs border-0 ${churnBadge(u.churnProb)}`}>{churnLabel(u.churnProb)}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {u.plan} plan · Last active {u.lastActive}
                    </p>
                  </div>
                  <span className={`text-lg font-bold ${churnColor(u.churnProb)}`}>{u.churnProb}%</span>
                </div>
                <Progress value={u.churnProb} className="h-1.5 mb-2" />
                <div className="flex flex-wrap gap-1 mb-2">
                  {u.signals.map(s => (
                    <span key={s} className="text-xs bg-white/70 border rounded px-1.5 py-0.5">{s}</span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-7 text-xs">
                    <Mail className="h-3 w-3 mr-1" /> Email
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs">
                    <Phone className="h-3 w-3 mr-1" /> Call
                  </Button>
                  <Button size="sm" className="h-7 text-xs">
                    <Zap className="h-3 w-3 mr-1" /> Offer Discount
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Churn factor radar */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Churn Risk Factors</CardTitle>
            <CardDescription>Engagement health across key predictors</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="factor" tick={{ fontSize: 11 }} />
                <Radar name="Health Score" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
                <Tooltip formatter={(v: number) => `${v}%`} />
              </RadarChart>
            </ResponsiveContainer>

            <div className="space-y-2 mt-2">
              {radarData.map(f => (
                <div key={f.factor} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-28">{f.factor}</span>
                  <Progress value={f.value} className="flex-1 h-2" />
                  <span className="text-xs font-medium w-8 text-right">{f.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Churn Prevention Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { action: 'Send re-engagement email to 29-day inactive users', impact: 'High', effort: 'Low', segment: '52 users' },
              { action: 'Offer 20% discount to trial users expiring in 3 days', impact: 'High', effort: 'Low', segment: '18 users' },
              { action: 'Trigger onboarding checklist for users with <3 features used', impact: 'Medium', effort: 'Medium', segment: '134 users' },
              { action: 'Schedule success call for medium-risk paid users', impact: 'High', effort: 'High', segment: '118 users' },
            ].map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{rec.action}</p>
                  <div className="flex gap-2 mt-1">
                    <Badge variant="outline" className="text-xs">Impact: {rec.impact}</Badge>
                    <Badge variant="outline" className="text-xs">Effort: {rec.effort}</Badge>
                    <Badge variant="outline" className="text-xs">{rec.segment}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
