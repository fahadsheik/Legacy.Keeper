'use client';

import { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Download, FileSpreadsheet, Printer, Share2, RefreshCw } from 'lucide-react';

interface Props {
  timePeriod: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  setTimePeriod: (v: 'weekly' | 'monthly' | 'quarterly' | 'yearly') => void;
  metricType: 'all' | 'revenue' | 'users' | 'churn';
  setMetricType: (v: 'all' | 'revenue' | 'users' | 'churn') => void;
  printRef: RefObject<HTMLDivElement>;
}

export function ExecutiveSummaryHeader({ timePeriod, setTimePeriod, metricType, setMetricType, printRef }: Props) {
  const handlePrint = () => window.print();

  const handleExportCSV = () => {
    const csvData = [
      ['Metric', 'Current Value', 'Change MoM', 'Change YoY'],
      ['Total Revenue', '₹1,30,000', '+4%', '+12%'],
      ['Total Users', '1,245', '+8%', '+25%'],
      ['Active Trials', '83', '-3%', '+15%'],
      ['Conversion Rate', '6.7%', '+0.4%', '+2%'],
      ['Churn Rate', '2.1%', '-0.3%', '-0.8%'],
      ['ARR', '₹15,60,000', '+4%', '+12%'],
    ];
    const csv = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `executive-summary-${timePeriod}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">Executive Summary</h1>
            <Badge variant="secondary" className="text-xs">ARR: ₹15L</Badge>
            <Badge className="text-xs bg-green-100 text-green-700 border-green-200">Growth: 12% YoY</Badge>
            <Badge variant="outline" className="text-xs">Top Plan: Basic</Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            High-level business performance report for stakeholder presentations
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print / PDF
          </Button>
          <Button size="sm">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Period:</span>
          <Select value={timePeriod} onValueChange={(v) => setTimePeriod(v as any)}>
            <SelectTrigger className="w-36 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Metric Type:</span>
          <Select value={metricType} onValueChange={(v) => setMetricType(v as any)}>
            <SelectTrigger className="w-36 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Metrics</SelectItem>
              <SelectItem value="revenue">Revenue</SelectItem>
              <SelectItem value="users">Users</SelectItem>
              <SelectItem value="churn">Churn</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
