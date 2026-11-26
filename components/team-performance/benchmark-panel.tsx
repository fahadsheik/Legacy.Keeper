'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, AlertCircle, Save } from 'lucide-react';

interface Benchmark {
  id: string; metric: string; team: string;
  current: number; target: number; unit: string;
}

const initialBenchmarks: Benchmark[] = [
  { id: 'b1', metric: 'SLA Compliance', team: 'Support', current: 95, target: 95, unit: '%' },
  { id: 'b2', metric: 'Avg Resolution Time', team: 'Support', current: 3.5, target: 3.0, unit: 'hrs' },
  { id: 'b3', metric: 'CSAT Score', team: 'Support', current: 4.7, target: 4.5, unit: '/5' },
  { id: 'b4', metric: 'Ticket Backlog', team: 'Support', current: 12, target: 10, unit: 'tickets' },
  { id: 'b5', metric: 'Ops Efficiency', team: 'Operations', current: 90, target: 92, unit: '%' },
  { id: 'b6', metric: 'Process Completion Rate', team: 'Operations', current: 88, target: 90, unit: '%' },
  { id: 'b7', metric: 'Affiliate Conversion', team: 'Affiliate', current: 28, target: 30, unit: '%' },
  { id: 'b8', metric: 'Active Affiliates', team: 'Affiliate', current: 38, target: 45, unit: 'members' },
];

const statusIcon = (current: number, target: number, unit: string) => {
  // For resolution time and backlog, lower is better
  const lowerIsBetter = unit === 'hrs' || unit === 'tickets';
  const met = lowerIsBetter ? current <= target : current >= target;
  const close = lowerIsBetter
    ? current <= target * 1.15
    : current >= target * 0.9;

  if (met) return <CheckCircle className="h-4 w-4 text-green-500" />;
  if (close) return <AlertCircle className="h-4 w-4 text-amber-500" />;
  return <XCircle className="h-4 w-4 text-red-500" />;
};

const statusBadge = (current: number, target: number, unit: string) => {
  const lowerIsBetter = unit === 'hrs' || unit === 'tickets';
  const met = lowerIsBetter ? current <= target : current >= target;
  const close = lowerIsBetter ? current <= target * 1.15 : current >= target * 0.9;
  if (met) return 'bg-green-100 text-green-700';
  if (close) return 'bg-amber-100 text-amber-700';
  return 'bg-red-100 text-red-700';
};

const statusLabel = (current: number, target: number, unit: string) => {
  const lowerIsBetter = unit === 'hrs' || unit === 'tickets';
  const met = lowerIsBetter ? current <= target : current >= target;
  const close = lowerIsBetter ? current <= target * 1.15 : current >= target * 0.9;
  if (met) return 'On Target';
  if (close) return 'Near Target';
  return 'Below Target';
};

interface Props { teamFilter: string; }

export function BenchmarkPanel({ teamFilter }: Props) {
  const [benchmarks, setBenchmarks] = useState(initialBenchmarks);
  const [saved, setSaved] = useState(false);

  const updateTarget = (id: string, value: string) => {
    setBenchmarks(prev => prev.map(b => b.id === id ? { ...b, target: parseFloat(value) || 0 } : b));
    setSaved(false);
  };

  const filtered = benchmarks.filter(b =>
    teamFilter === 'all' ||
    b.team.toLowerCase() === teamFilter
  );

  const grouped = filtered.reduce((acc, b) => {
    if (!acc[b.team]) acc[b.team] = [];
    acc[b.team].push(b);
    return acc;
  }, {} as Record<string, Benchmark[]>);

  const teamColors: Record<string, string> = {
    Support: 'text-green-700 bg-green-50 border-green-200',
    Operations: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    Affiliate: 'text-amber-700 bg-amber-50 border-amber-200',
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Benchmarks Met', value: benchmarks.filter(b => { const l = b.unit === 'hrs' || b.unit === 'tickets'; return l ? b.current <= b.target : b.current >= b.target; }).length, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Near Target', value: benchmarks.filter(b => { const l = b.unit === 'hrs' || b.unit === 'tickets'; const met = l ? b.current <= b.target : b.current >= b.target; const close = l ? b.current <= b.target * 1.15 : b.current >= b.target * 0.9; return !met && close; }).length, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Below Target', value: benchmarks.filter(b => { const l = b.unit === 'hrs' || b.unit === 'tickets'; const close = l ? b.current <= b.target * 1.15 : b.current >= b.target * 0.9; return !close; }).length, color: 'text-red-600', bg: 'bg-red-50' },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className={`p-4 ${s.bg} rounded-lg`}>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">of {benchmarks.length} metrics</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Benchmark cards by team */}
      {Object.entries(grouped).map(([team, items]) => (
        <Card key={team}>
          <CardHeader className="pb-3">
            <CardTitle className={`text-sm font-semibold px-2 py-1 rounded-md border w-fit ${teamColors[team]}`}>
              {team} Team
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map(b => {
              const lowerIsBetter = b.unit === 'hrs' || b.unit === 'tickets';
              const progressVal = lowerIsBetter
                ? Math.max(0, 100 - ((b.current - b.target) / b.target) * 100)
                : Math.min(100, (b.current / b.target) * 100);

              return (
                <div key={b.id} className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3">
                    <div className="flex items-center gap-2">
                      {statusIcon(b.current, b.target, b.unit)}
                      <span className="text-sm font-medium">{b.metric}</span>
                    </div>
                    <Badge className={`text-xs border-0 mt-1 ${statusBadge(b.current, b.target, b.unit)}`}>
                      {statusLabel(b.current, b.target, b.unit)}
                    </Badge>
                  </div>
                  <div className="col-span-5">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Current: <strong>{b.current}{b.unit}</strong></span>
                      <span className="text-muted-foreground">Target: <strong>{b.target}{b.unit}</strong></span>
                    </div>
                    <Progress value={Math.min(100, Math.max(0, progressVal))} className="h-2" />
                  </div>
                  <div className="col-span-4 flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground whitespace-nowrap">Set Target:</Label>
                    <Input
                      type="number"
                      value={b.target}
                      onChange={e => updateTarget(b.id, e.target.value)}
                      className="h-7 text-xs w-20"
                      step={b.unit === '/5' ? 0.1 : 1}
                    />
                    <span className="text-xs text-muted-foreground">{b.unit}</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-end">
        <Button onClick={() => setSaved(true)}>
          <Save className="h-4 w-4 mr-2" />
          {saved ? 'Saved!' : 'Save Benchmarks'}
        </Button>
      </div>
    </div>
  );
}
