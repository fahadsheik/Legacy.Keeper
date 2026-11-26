'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = ['6am', '8am', '10am', '12pm', '2pm', '4pm', '6pm', '8pm', '10pm'];

// Activity intensity 0-4
const heatmapData: number[][] = [
  [1, 2, 3, 4, 3, 2, 1, 2, 1],
  [1, 3, 4, 4, 4, 3, 2, 3, 2],
  [2, 3, 4, 4, 4, 3, 2, 3, 2],
  [1, 3, 4, 4, 3, 3, 2, 3, 2],
  [1, 2, 3, 4, 3, 2, 2, 2, 1],
  [0, 1, 2, 3, 2, 2, 3, 3, 2],
  [0, 1, 1, 2, 2, 1, 2, 2, 1],
];

const intensityColors = [
  'bg-gray-100',
  'bg-indigo-100',
  'bg-indigo-300',
  'bg-indigo-500',
  'bg-indigo-700',
];

const intensityLabels = ['None', 'Low', 'Medium', 'High', 'Peak'];

export function EngagementHeatmap() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">User Engagement Heatmap</CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Activity:</span>
            {intensityColors.map((c, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className={`w-3 h-3 rounded-sm ${c} border border-gray-200`} />
                <span className="text-xs text-muted-foreground">{intensityLabels[i]}</span>
              </div>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="min-w-[500px]">
            {/* Hour labels */}
            <div className="flex ml-12 mb-1">
              {hours.map(h => (
                <div key={h} className="flex-1 text-center text-xs text-muted-foreground">{h}</div>
              ))}
            </div>
            {/* Grid */}
            {days.map((day, di) => (
              <div key={day} className="flex items-center gap-1 mb-1">
                <span className="w-10 text-xs text-muted-foreground text-right pr-2">{day}</span>
                {heatmapData[di].map((intensity, hi) => (
                  <div
                    key={hi}
                    className={`flex-1 h-8 rounded-sm ${intensityColors[intensity]} border border-white transition-all hover:scale-110 cursor-default`}
                    title={`${day} ${hours[hi]}: ${intensityLabels[intensity]} activity`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Peak engagement: Tuesday–Thursday, 10am–2pm. Lowest: Sunday mornings.
        </p>
      </CardContent>
    </Card>
  );
}
