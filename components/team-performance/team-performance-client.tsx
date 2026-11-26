'use client';

import { useState } from 'react';
import { TeamPerformanceHeader } from './team-performance-header';
import { TeamKPIs } from './team-kpis';
import { TeamTable } from './team-table';
import { IndividualMetrics } from './individual-metrics';
import { TeamTrendsChart } from './team-trends-chart';
import { BenchmarkPanel } from './benchmark-panel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table2, BarChart2, User, Target } from 'lucide-react';

export function TeamPerformanceClient() {
  const [teamFilter, setTeamFilter] = useState<'all' | 'support' | 'operations' | 'affiliate'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'agent' | 'manager' | 'affiliate_tier'>('all');
  const [timePeriod, setTimePeriod] = useState<'weekly' | 'monthly' | 'quarterly'>('monthly');

  return (
    <div className="space-y-6">
      <TeamPerformanceHeader
        teamFilter={teamFilter} setTeamFilter={setTeamFilter}
        roleFilter={roleFilter} setRoleFilter={setRoleFilter}
        timePeriod={timePeriod} setTimePeriod={setTimePeriod}
      />

      <TeamKPIs />

      <Tabs defaultValue="teams" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="teams" className="flex items-center gap-2">
            <Table2 className="h-4 w-4" /> Team Overview
          </TabsTrigger>
          <TabsTrigger value="individual" className="flex items-center gap-2">
            <User className="h-4 w-4" /> Individual Metrics
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" /> Trends
          </TabsTrigger>
          <TabsTrigger value="benchmarks" className="flex items-center gap-2">
            <Target className="h-4 w-4" /> Benchmarks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teams">
          <TeamTable teamFilter={teamFilter} roleFilter={roleFilter} timePeriod={timePeriod} />
        </TabsContent>
        <TabsContent value="individual">
          <IndividualMetrics teamFilter={teamFilter} roleFilter={roleFilter} />
        </TabsContent>
        <TabsContent value="trends">
          <TeamTrendsChart timePeriod={timePeriod} teamFilter={teamFilter} />
        </TabsContent>
        <TabsContent value="benchmarks">
          <BenchmarkPanel teamFilter={teamFilter} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
