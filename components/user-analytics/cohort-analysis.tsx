'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Retention % for each cohort month over subsequent months
const cohorts = [
  { label: 'Nov 2024', size: 142, retention: [100, 78, 65, 58, 52, 49] },
  { label: 'Dec 2024', size: 158, retention: [100, 81, 68, 61, 55, 51] },
  { label: 'Jan 2025', size: 171, retention: [100, 83, 71, 63, 57] },
  { label: 'Feb 2025', size: 163, retention: [100, 85, 73, 66] },
  { label: 'Mar 2025', size: 189, retention: [100, 87, 75] },
  { label: 'Apr 2025', size: 177, retention: [100, 89] },
];

const maxMonths = 6;

const getColor = (value: number | undefined) => {
  if (value === undefined) return 'bg-gray-50 text-gray-300';
  if (value === 100) return 'bg-indigo-600 text-white';
  if (value >= 80) return 'bg-indigo-400 text-white';
  if (value >= 65) return 'bg-indigo-300 text-white';
  if (value >= 50) return 'bg-indigo-200 text-indigo-900';
  if (value >= 35) return 'bg-indigo-100 text-indigo-800';
  return 'bg-gray-100 text-gray-600';
};

export function CohortAnalysis() {
  const [view, setView] = useState<'retention' | 'absolute'>('retention');

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Cohort Retention Matrix</CardTitle>
              <CardDescription>User retention by signup cohort over time</CardDescription>
            </div>
            <Select value={view} onValueChange={(v) => setView(v as any)}>
              <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="retention">% Retention</SelectItem>
                <SelectItem value="absolute">Absolute Users</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground w-28">Cohort</th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground w-16">Size</th>
                  {Array.from({ length: maxMonths }, (_, i) => (
                    <th key={i} className="text-center py-2 px-1 text-xs font-semibold text-muted-foreground w-20">
                      Month {i}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cohorts.map((cohort) => (
                  <tr key={cohort.label}>
                    <td className="py-2 pr-4 text-xs font-medium">{cohort.label}</td>
                    <td className="py-2 pr-4 text-xs text-muted-foreground">{cohort.size}</td>
                    {Array.from({ length: maxMonths }, (_, i) => {
                      const retVal = cohort.retention[i];
                      const displayVal = view === 'retention'
                        ? retVal !== undefined ? `${retVal}%` : ''
                        : retVal !== undefined ? Math.round(cohort.size * retVal / 100).toString() : '';
                      return (
                        <td key={i} className="py-2 px-1">
                          <div className={`rounded text-center text-xs font-medium py-1.5 px-1 ${getColor(retVal)}`}>
                            {displayVal}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <span className="text-xs text-muted-foreground">Retention:</span>
            {[
              { label: '100%', cls: 'bg-indigo-600' },
              { label: '≥80%', cls: 'bg-indigo-400' },
              { label: '≥65%', cls: 'bg-indigo-300' },
              { label: '≥50%', cls: 'bg-indigo-200' },
              { label: '<50%', cls: 'bg-indigo-100' },
            ].map(({ label, cls }) => (
              <div key={label} className="flex items-center gap-1">
                <div className={`w-4 h-4 rounded ${cls}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Best Cohort', value: 'Apr 2025', sub: '89% Month-1 retention', color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Avg Month-3 Retention', value: '65%', sub: '+4% vs prior 3 months', color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Cohort Growth', value: '+25%', sub: 'Nov → Apr cohort size', color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map(item => (
          <Card key={item.label}>
            <CardContent className={`p-4 ${item.bg} rounded-lg`}>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className={`text-2xl font-bold mt-1 ${item.color}`}>{item.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
