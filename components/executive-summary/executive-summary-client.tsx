'use client';

import { useState, useRef } from 'react';
import { ExecutiveSummaryHeader } from '@/components/executive-summary/executive-summary-header';
import { KPICards } from '@/components/executive-summary/kpi-cards';
import { MetricsTable } from '@/components/executive-summary/metrics-table';
import { GrowthTrendsChart } from '@/components/executive-summary/growth-trends-chart';
import { RevenueBreakdownChart } from '@/components/executive-summary/revenue-breakdown-chart';
import { StrategicInsights } from '@/components/executive-summary/strategic-insights';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart2, Table2, Lightbulb } from 'lucide-react';

export function ExecutiveSummaryClient() {
  const [timePeriod, setTimePeriod] = useState<'weekly' | 'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [metricType, setMetricType] = useState<'all' | 'revenue' | 'users' | 'churn'>('all');
  const printRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-6" ref={printRef}>
      <ExecutiveSummaryHeader
        timePeriod={timePeriod}
        setTimePeriod={setTimePeriod}
        metricType={metricType}
        setMetricType={setMetricType}
        printRef={printRef}
      />

      <KPICards timePeriod={timePeriod} />

      <Tabs defaultValue="charts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="charts" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Visualizations
          </TabsTrigger>
          <TabsTrigger value="table" className="flex items-center gap-2">
            <Table2 className="h-4 w-4" />
            Metrics Table
          </TabsTrigger>
          <TabsTrigger value="insights" className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            Strategic Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="charts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GrowthTrendsChart timePeriod={timePeriod} />
            <RevenueBreakdownChart timePeriod={timePeriod} />
          </div>
        </TabsContent>

        <TabsContent value="table">
          <MetricsTable timePeriod={timePeriod} metricType={metricType} />
        </TabsContent>

        <TabsContent value="insights">
          <StrategicInsights timePeriod={timePeriod} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
