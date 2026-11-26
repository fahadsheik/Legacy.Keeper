'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowUpDown, TrendingUp, TrendingDown } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  type: 'support' | 'operations' | 'affiliate';
  members: number;
  avgResolution: string | null;
  csat: number | null;
  efficiency: number;
  efficiencyLabel: string;
  sla: number | null;
  openTickets: number | null;
  trend: 'up' | 'down';
}

const teams: Team[] = [
  { id: 't1', name: 'Support Team', type: 'support', members: 10, avgResolution: '3.5 hrs', csat: 4.7, efficiency: 95, efficiencyLabel: '95%', sla: 95, openTickets: 12, trend: 'up' },
  { id: 't2', name: 'Operations Team', type: 'operations', members: 5, avgResolution: null, csat: null, efficiency: 90, efficiencyLabel: '90%', sla: null, openTickets: null, trend: 'up' },
  { id: 't3', name: 'Affiliate Team', type: 'affiliate', members: 50, avgResolution: null, csat: null, efficiency: 28, efficiencyLabel: '28% Conv.', sla: null, openTickets: null, trend: 'up' },
];

const typeColors: Record<string, string> = {
  support: 'bg-blue-100 text-blue-700',
  operations: 'bg-purple-100 text-purple-700',
  affiliate: 'bg-amber-100 text-amber-700',
};

type SortKey = 'name' | 'members' | 'efficiency' | 'csat';

interface Props { teamFilter: string; roleFilter: string; timePeriod: string; }

export function TeamTable({ teamFilter }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('efficiency');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = teams
    .filter(t => teamFilter === 'all' || t.type === teamFilter)
    .sort((a, b) => {
      const av = sortKey === 'name' ? a.name : sortKey === 'csat' ? (a.csat ?? 0) : (a[sortKey] as number);
      const bv = sortKey === 'name' ? b.name : sortKey === 'csat' ? (b.csat ?? 0) : (b[sortKey] as number);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const SortBtn = ({ label, field }: { label: string; field: SortKey }) => (
    <Button variant="ghost" size="sm" className="h-auto p-0 font-semibold text-xs hover:bg-transparent" onClick={() => handleSort(field)}>
      {label}<ArrowUpDown className="ml-1 h-3 w-3" />
    </Button>
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Team Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 pr-4"><SortBtn label="Team Name" field="name" /></th>
                <th className="text-left py-3 pr-4"><SortBtn label="Members" field="members" /></th>
                <th className="text-left py-3 pr-4 text-xs font-semibold text-muted-foreground">Avg Resolution</th>
                <th className="text-left py-3 pr-4"><SortBtn label="CSAT Score" field="csat" /></th>
                <th className="text-left py-3 pr-4"><SortBtn label="Efficiency" field="efficiency" /></th>
                <th className="text-left py-3 pr-4 text-xs font-semibold text-muted-foreground">SLA %</th>
                <th className="text-left py-3 text-xs font-semibold text-muted-foreground">Open Tickets</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(team => (
                <tr key={team.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-2">
                      {team.trend === 'up'
                        ? <TrendingUp className="h-4 w-4 text-green-500 flex-shrink-0" />
                        : <TrendingDown className="h-4 w-4 text-red-500 flex-shrink-0" />}
                      <div>
                        <p className="font-semibold">{team.name}</p>
                        <Badge className={`text-xs border-0 mt-0.5 ${typeColors[team.type]}`}>{team.type}</Badge>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 font-medium">{team.members}</td>
                  <td className="py-4 pr-4 text-muted-foreground">{team.avgResolution ?? '—'}</td>
                  <td className="py-4 pr-4">
                    {team.csat
                      ? <span className="font-semibold text-amber-600">{team.csat} / 5</span>
                      : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="py-4 pr-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold">{team.efficiencyLabel}</span>
                      </div>
                      <Progress value={team.type === 'affiliate' ? team.efficiency * 3 : team.efficiency} className="h-1.5 w-24" />
                    </div>
                  </td>
                  <td className="py-4 pr-4">
                    {team.sla
                      ? <span className={`font-semibold ${team.sla >= 90 ? 'text-green-600' : 'text-amber-600'}`}>{team.sla}%</span>
                      : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="py-4">
                    {team.openTickets !== null
                      ? <Badge variant="outline" className="text-xs">{team.openTickets} open</Badge>
                      : <span className="text-muted-foreground">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
