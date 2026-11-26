'use client';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Download, Play, Users, TrendingDown, Activity } from 'lucide-react';

interface Props {
  planFilter: string; setPlanFilter: (v: any) => void;
  cohortFilter: string; setCohortFilter: (v: any) => void;
  geoFilter: string; setGeoFilter: (v: any) => void;
}

export function UserAnalyticsHeader({ planFilter, setPlanFilter, cohortFilter, setCohortFilter, geoFilter, setGeoFilter }: Props) {
  const handleExport = () => {
    const csv = [
      ['User ID', 'Name', 'Plan', 'Engagement', 'Last Active', 'Churn Probability'],
      ['U001', 'Priya Sharma', 'Advanced Plan', 'High (85%)', 'Apr 28 2025', 'Low (5%)'],
      ['U002', 'Rahul Verma', 'Basic Plan', 'Medium (65%)', 'Apr 27 2025', 'Medium (25%)'],
      ['U003', 'Ananya Patel', 'Trial', 'Low (40%)', 'Apr 25 2025', 'High (72%)'],
    ].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'user-analytics.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold">User Analytics</h1>
            <Badge variant="secondary" className="text-xs flex items-center gap-1">
              <Users className="h-3 w-3" /> Active Users: 1,000
            </Badge>
            <Badge className="text-xs bg-green-100 text-green-700 border-green-200 flex items-center gap-1">
              <Activity className="h-3 w-3" /> Avg Retention: 91%
            </Badge>
            <Badge className="text-xs bg-amber-100 text-amber-700 border-amber-200 flex items-center gap-1">
              <TrendingDown className="h-3 w-3" /> Churn Risk: 5%
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            In-depth analysis of user behavior, engagement patterns, and feature adoption
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export Data
          </Button>
          <Button size="sm">
            <Play className="h-4 w-4 mr-2" /> Run Churn Prediction
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Plan:</span>
          <Select value={planFilter} onValueChange={setPlanFilter}>
            <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Plans</SelectItem>
              <SelectItem value="trial">Trial</SelectItem>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="pro">Pro</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Cohort:</span>
          <Select value={cohortFilter} onValueChange={setCohortFilter}>
            <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              <SelectItem value="trial">Trial Users</SelectItem>
              <SelectItem value="paid">Paid Users</SelectItem>
              <SelectItem value="inactive">Inactive Users</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Geography:</span>
          <Select value={geoFilter} onValueChange={setGeoFilter}>
            <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              <SelectItem value="metro">Metro Cities</SelectItem>
              <SelectItem value="tier2">Tier 2 Cities</SelectItem>
              <SelectItem value="tier3">Tier 3 Cities</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
