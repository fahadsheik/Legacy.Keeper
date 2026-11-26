'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowUpDown, Search } from 'lucide-react';

interface User {
  id: string; name: string; plan: 'trial' | 'basic' | 'pro' | 'enterprise';
  cohort: 'trial' | 'paid' | 'inactive'; geo: 'metro' | 'tier2' | 'tier3';
  engagement: number; lastActive: string; churnProb: number; features: number;
}

const users: User[] = [
  { id: 'U001', name: 'Priya Sharma', plan: 'enterprise', cohort: 'paid', geo: 'metro', engagement: 85, lastActive: 'Apr 28, 2025', churnProb: 5, features: 9 },
  { id: 'U002', name: 'Rahul Verma', plan: 'basic', cohort: 'paid', geo: 'metro', engagement: 65, lastActive: 'Apr 27, 2025', churnProb: 25, features: 4 },
  { id: 'U003', name: 'Ananya Patel', plan: 'trial', cohort: 'trial', geo: 'tier2', engagement: 40, lastActive: 'Apr 25, 2025', churnProb: 72, features: 2 },
  { id: 'U004', name: 'Vikram Singh', plan: 'pro', cohort: 'paid', geo: 'metro', engagement: 78, lastActive: 'Apr 28, 2025', churnProb: 10, features: 7 },
  { id: 'U005', name: 'Meera Nair', plan: 'basic', cohort: 'paid', geo: 'tier2', engagement: 55, lastActive: 'Apr 22, 2025', churnProb: 38, features: 3 },
  { id: 'U006', name: 'Arjun Reddy', plan: 'trial', cohort: 'trial', geo: 'tier3', engagement: 30, lastActive: 'Apr 20, 2025', churnProb: 81, features: 1 },
  { id: 'U007', name: 'Kavya Iyer', plan: 'enterprise', cohort: 'paid', geo: 'metro', engagement: 92, lastActive: 'Apr 28, 2025', churnProb: 3, features: 11 },
  { id: 'U008', name: 'Rohan Das', plan: 'pro', cohort: 'paid', geo: 'tier2', engagement: 70, lastActive: 'Apr 26, 2025', churnProb: 18, features: 6 },
  { id: 'U009', name: 'Sneha Kulkarni', plan: 'basic', cohort: 'inactive', geo: 'tier3', engagement: 15, lastActive: 'Mar 30, 2025', churnProb: 90, features: 1 },
  { id: 'U010', name: 'Aditya Joshi', plan: 'pro', cohort: 'paid', geo: 'metro', engagement: 82, lastActive: 'Apr 27, 2025', churnProb: 8, features: 8 },
];

const planColors: Record<string, string> = {
  trial: 'bg-gray-100 text-gray-700',
  basic: 'bg-blue-100 text-blue-700',
  pro: 'bg-purple-100 text-purple-700',
  enterprise: 'bg-amber-100 text-amber-700',
};

const churnColor = (p: number) =>
  p <= 20 ? 'text-green-600' : p <= 50 ? 'text-amber-600' : 'text-red-600';

const churnLabel = (p: number) =>
  p <= 20 ? 'Low' : p <= 50 ? 'Medium' : 'High';

const engagementColor = (e: number) =>
  e >= 70 ? 'text-green-600' : e >= 45 ? 'text-amber-600' : 'text-red-600';

const engagementLabel = (e: number) =>
  e >= 70 ? 'High' : e >= 45 ? 'Medium' : 'Low';

type SortKey = 'name' | 'engagement' | 'churnProb' | 'features';

interface Props {
  planFilter: string; cohortFilter: string; geoFilter: string;
}

export function UserTable({ planFilter, cohortFilter, geoFilter }: Props) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('engagement');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = users
    .filter(u => planFilter === 'all' || u.plan === planFilter)
    .filter(u => cohortFilter === 'all' || u.cohort === cohortFilter)
    .filter(u => geoFilter === 'all' || u.geo === geoFilter)
    .filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.id.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = sortKey === 'name' ? a.name : a[sortKey];
      const bv = sortKey === 'name' ? b.name : b[sortKey];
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
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-base">User List <span className="text-sm font-normal text-muted-foreground">({filtered.length} users)</span></CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users..." className="pl-8 h-8 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 pr-4 text-xs font-semibold text-muted-foreground">User ID</th>
                <th className="text-left py-3 pr-4"><SortBtn label="Name" field="name" /></th>
                <th className="text-left py-3 pr-4 text-xs font-semibold text-muted-foreground">Plan Type</th>
                <th className="text-left py-3 pr-4"><SortBtn label="Engagement" field="engagement" /></th>
                <th className="text-left py-3 pr-4 text-xs font-semibold text-muted-foreground">Last Active</th>
                <th className="text-left py-3 pr-4"><SortBtn label="Features Used" field="features" /></th>
                <th className="text-left py-3"><SortBtn label="Churn Probability" field="churnProb" /></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{u.id}</td>
                  <td className="py-3 pr-4 font-medium">{u.name}</td>
                  <td className="py-3 pr-4">
                    <Badge className={`text-xs capitalize border-0 ${planColors[u.plan]}`}>{u.plan}</Badge>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`font-medium ${engagementColor(u.engagement)}`}>
                      {engagementLabel(u.engagement)} ({u.engagement}%)
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{u.lastActive}</td>
                  <td className="py-3 pr-4">{u.features} / 12</td>
                  <td className="py-3">
                    <span className={`font-semibold ${churnColor(u.churnProb)}`}>
                      {churnLabel(u.churnProb)} ({u.churnProb}%)
                    </span>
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
