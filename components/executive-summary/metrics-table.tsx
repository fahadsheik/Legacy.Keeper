'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';

interface Metric {
  name: string;
  type: 'revenue' | 'users' | 'churn';
  currentValue: string;
  rawValue: number;
  changeMoM: number;
  changeYoY: number;
}

const allMetrics: Metric[] = [
  { name: 'Total Revenue', type: 'revenue', currentValue: '₹1,30,000', rawValue: 130000, changeMoM: 4, changeYoY: 12 },
  { name: 'ARR', type: 'revenue', currentValue: '₹15,60,000', rawValue: 1560000, changeMoM: 4, changeYoY: 12 },
  { name: 'MRR', type: 'revenue', currentValue: '₹1,30,000', rawValue: 130000, changeMoM: 4, changeYoY: 12 },
  { name: 'Avg Revenue Per User', type: 'revenue', currentValue: '₹1,044', rawValue: 1044, changeMoM: -3, changeYoY: -10 },
  { name: 'Total Users', type: 'users', currentValue: '1,245', rawValue: 1245, changeMoM: 8, changeYoY: 25 },
  { name: 'Active Trials', type: 'users', currentValue: '83', rawValue: 83, changeMoM: -3, changeYoY: 15 },
  { name: 'New Signups (Month)', type: 'users', currentValue: '94', rawValue: 94, changeMoM: 6, changeYoY: 30 },
  { name: 'Paying Customers', type: 'users', currentValue: '1,162', rawValue: 1162, changeMoM: 9, changeYoY: 24 },
  { name: 'Conversion Rate', type: 'churn', currentValue: '6.7%', rawValue: 6.7, changeMoM: 0.4, changeYoY: 2 },
  { name: 'Churn Rate', type: 'churn', currentValue: '2.1%', rawValue: 2.1, changeMoM: -0.3, changeYoY: -0.8 },
  { name: 'Net Revenue Retention', type: 'churn', currentValue: '108%', rawValue: 108, changeMoM: 1, changeYoY: 5 },
];

type SortKey = 'name' | 'rawValue' | 'changeMoM' | 'changeYoY';

interface Props {
  timePeriod: string;
  metricType: 'all' | 'revenue' | 'users' | 'churn';
}

export function MetricsTable({ timePeriod, metricType }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filtered = allMetrics
    .filter(m => metricType === 'all' || m.type === metricType)
    .sort((a, b) => {
      const aVal = sortKey === 'name' ? a.name : (a[sortKey] as number);
      const bVal = sortKey === 'name' ? b.name : (b[sortKey] as number);
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const ChangeCell = ({ value }: { value: number }) => (
    <div className="flex items-center gap-1">
      {value >= 0 ? (
        <TrendingUp className="h-3 w-3 text-green-500" />
      ) : (
        <TrendingDown className="h-3 w-3 text-red-500" />
      )}
      <span className={`text-sm font-medium ${value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
        {value >= 0 ? '+' : ''}{value}%
      </span>
    </div>
  );

  const SortButton = ({ label, sortField }: { label: string; sortField: SortKey }) => (
    <Button
      variant="ghost"
      size="sm"
      className="h-auto p-0 font-semibold text-xs hover:bg-transparent"
      onClick={() => handleSort(sortField)}
    >
      {label}
      <ArrowUpDown className="ml-1 h-3 w-3" />
    </Button>
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          Metrics Overview
          <span className="ml-2 text-sm font-normal text-muted-foreground capitalize">— {timePeriod}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 pr-4 w-48">
                  <SortButton label="Metric" sortField="name" />
                </th>
                <th className="text-left py-3 pr-4">
                  <SortButton label="Current Value" sortField="rawValue" />
                </th>
                <th className="text-left py-3 pr-4">
                  <SortButton label="Change (MoM)" sortField="changeMoM" />
                </th>
                <th className="text-left py-3">
                  <SortButton label="Change (YoY)" sortField="changeYoY" />
                </th>
                <th className="text-left py-3">Type</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((metric) => (
                <tr key={metric.name} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="py-3 pr-4 font-medium">{metric.name}</td>
                  <td className="py-3 pr-4 font-mono">{metric.currentValue}</td>
                  <td className="py-3 pr-4"><ChangeCell value={metric.changeMoM} /></td>
                  <td className="py-3"><ChangeCell value={metric.changeYoY} /></td>
                  <td className="py-3">
                    <Badge variant="outline" className="text-xs capitalize">{metric.type}</Badge>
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
