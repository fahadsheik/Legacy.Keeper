'use client';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Download, SlidersHorizontal, Trophy } from 'lucide-react';

interface Props {
  teamFilter: string; setTeamFilter: (v: any) => void;
  roleFilter: string; setRoleFilter: (v: any) => void;
  timePeriod: string; setTimePeriod: (v: any) => void;
}

export function TeamPerformanceHeader({ teamFilter, setTeamFilter, roleFilter, setRoleFilter, timePeriod, setTimePeriod }: Props) {
  const handleExport = () => {
    const csv = [
      ['Team Name', 'Member Count', 'Avg Resolution', 'CSAT Score', 'Efficiency'],
      ['Support Team', '10', '3.5 hrs', '4.7/5', '95%'],
      ['Operations Team', '5', 'N/A', 'N/A', '90%'],
      ['Affiliate Team', '50', 'N/A', 'N/A', '28% Conv.'],
    ].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'team-performance.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold">Team Performance</h1>
            <Badge variant="secondary" className="text-xs">Support SLA: 95%</Badge>
            <Badge className="text-xs bg-blue-100 text-blue-700 border-blue-200">Ops Efficiency: 90%</Badge>
            <Badge className="text-xs bg-amber-100 text-amber-700 border-amber-200">Affiliate Conv.: 28%</Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Track support, operations, and affiliate team performance across key metrics
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm">
            <SlidersHorizontal className="h-4 w-4 mr-2" /> Set Benchmarks
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export Data
          </Button>
          <Button size="sm">
            <Trophy className="h-4 w-4 mr-2" /> Compare Teams
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Team:</span>
          <Select value={teamFilter} onValueChange={setTeamFilter}>
            <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Teams</SelectItem>
              <SelectItem value="support">Support</SelectItem>
              <SelectItem value="operations">Operations</SelectItem>
              <SelectItem value="affiliate">Affiliate</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Role:</span>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-40 h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="agent">Agent</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="affiliate_tier">Affiliate Tier</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Period:</span>
          <Select value={timePeriod} onValueChange={setTimePeriod}>
            <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
