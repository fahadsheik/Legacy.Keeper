'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Search, Star, TrendingUp, TrendingDown } from 'lucide-react';

interface Member {
  id: string; name: string; team: 'support' | 'operations' | 'affiliate';
  role: 'agent' | 'manager' | 'affiliate_tier';
  ticketsResolved: number | null; avgResolution: string | null;
  csat: number | null; efficiency: number; streak: number; trend: 'up' | 'down';
}

const members: Member[] = [
  { id: 'm1', name: 'Riya Kapoor', team: 'support', role: 'agent', ticketsResolved: 142, avgResolution: '2.8 hrs', csat: 4.9, efficiency: 98, streak: 12, trend: 'up' },
  { id: 'm2', name: 'Karan Mehta', team: 'support', role: 'agent', ticketsResolved: 118, avgResolution: '3.2 hrs', csat: 4.6, efficiency: 92, streak: 7, trend: 'up' },
  { id: 'm3', name: 'Divya Sharma', team: 'support', role: 'manager', ticketsResolved: 65, avgResolution: '4.1 hrs', csat: 4.5, efficiency: 88, streak: 4, trend: 'down' },
  { id: 'm4', name: 'Amit Tiwari', team: 'support', role: 'agent', ticketsResolved: 130, avgResolution: '3.0 hrs', csat: 4.8, efficiency: 95, streak: 9, trend: 'up' },
  { id: 'm5', name: 'Priya Nair', team: 'operations', role: 'manager', ticketsResolved: null, avgResolution: null, csat: null, efficiency: 94, streak: 6, trend: 'up' },
  { id: 'm6', name: 'Suresh Rao', team: 'operations', role: 'agent', ticketsResolved: null, avgResolution: null, csat: null, efficiency: 87, streak: 3, trend: 'down' },
  { id: 'm7', name: 'Neha Joshi', team: 'affiliate', role: 'affiliate_tier', ticketsResolved: null, avgResolution: null, csat: null, efficiency: 35, streak: 5, trend: 'up' },
  { id: 'm8', name: 'Rohit Gupta', team: 'affiliate', role: 'affiliate_tier', ticketsResolved: null, avgResolution: null, csat: null, efficiency: 22, streak: 2, trend: 'down' },
];

const roleColors: Record<string, string> = {
  agent: 'bg-blue-100 text-blue-700',
  manager: 'bg-purple-100 text-purple-700',
  affiliate_tier: 'bg-amber-100 text-amber-700',
};

const teamColors: Record<string, string> = {
  support: 'bg-green-100 text-green-700',
  operations: 'bg-indigo-100 text-indigo-700',
  affiliate: 'bg-orange-100 text-orange-700',
};

interface Props { teamFilter: string; roleFilter: string; }

export function IndividualMetrics({ teamFilter, roleFilter }: Props) {
  const [search, setSearch] = useState('');

  const filtered = members
    .filter(m => teamFilter === 'all' || m.team === teamFilter)
    .filter(m => roleFilter === 'all' || m.role === roleFilter)
    .filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="relative w-64">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search members..." className="pl-8 h-8 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(m => (
          <Card key={m.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    {m.trend === 'up'
                      ? <TrendingUp className="h-4 w-4 text-green-500" />
                      : <TrendingDown className="h-4 w-4 text-red-500" />}
                    <span className="font-semibold">{m.name}</span>
                  </div>
                  <div className="flex gap-1 mt-1">
                    <Badge className={`text-xs border-0 ${teamColors[m.team]}`}>{m.team}</Badge>
                    <Badge className={`text-xs border-0 ${roleColors[m.role]}`}>{m.role.replace('_', ' ')}</Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                    <span className="text-sm font-bold">{m.csat ?? '—'}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{m.streak} day streak</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Tickets Resolved</p>
                  <p className="font-semibold">{m.ticketsResolved ?? '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Avg Resolution</p>
                  <p className="font-semibold">{m.avgResolution ?? '—'}</p>
                </div>
              </div>

              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Efficiency</span>
                  <span className="font-semibold">{m.efficiency}%</span>
                </div>
                <Progress value={m.efficiency} className="h-1.5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
