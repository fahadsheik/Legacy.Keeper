'use client';

import { useState } from 'react';
import { UserAnalyticsHeader } from '@/components/user-analytics/user-analytics-header';
import { UserAnalyticsKPIs } from '@/components/user-analytics/user-analytics-kpis';
import { UserTable } from '@/components/user-analytics/user-table';
import { CohortAnalysis } from '@/components/user-analytics/cohort-analysis';
import { RetentionChart } from '@/components/user-analytics/retention-chart';
import { FeatureAdoptionChart } from '@/components/user-analytics/feature-adoption-chart';
import { ChurnPredictionPanel } from '@/components/user-analytics/churn-prediction-panel';
import { EngagementHeatmap } from '@/components/user-analytics/engagement-heatmap';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, BarChart2, Grid3X3, ShieldAlert } from 'lucide-react';

export function UserAnalyticsClient() {
  const [planFilter, setPlanFilter] = useState<'all' | 'trial' | 'basic' | 'pro' | 'enterprise'>('all');
  const [cohortFilter, setCohortFilter] = useState<'all' | 'trial' | 'paid' | 'inactive'>('all');
  const [geoFilter, setGeoFilter] = useState<'all' | 'metro' | 'tier2' | 'tier3'>('all');

  return (
    <div className="space-y-6">
      <UserAnalyticsHeader
        planFilter={planFilter}
        setPlanFilter={setPlanFilter}
        cohortFilter={cohortFilter}
        setCohortFilter={setCohortFilter}
        geoFilter={geoFilter}
        setGeoFilter={setGeoFilter}
      />

      <UserAnalyticsKPIs />

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            User Table
          </TabsTrigger>
          <TabsTrigger value="behavior" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Behavior & Retention
          </TabsTrigger>
          <TabsTrigger value="cohorts" className="flex items-center gap-2">
            <Grid3X3 className="h-4 w-4" />
            Cohort Analysis
          </TabsTrigger>
          <TabsTrigger value="churn" className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" />
            Churn Prediction
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <UserTable planFilter={planFilter} cohortFilter={cohortFilter} geoFilter={geoFilter} />
        </TabsContent>

        <TabsContent value="behavior" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RetentionChart />
            <FeatureAdoptionChart />
          </div>
          <EngagementHeatmap />
        </TabsContent>

        <TabsContent value="cohorts">
          <CohortAnalysis />
        </TabsContent>

        <TabsContent value="churn">
          <ChurnPredictionPanel planFilter={planFilter} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
