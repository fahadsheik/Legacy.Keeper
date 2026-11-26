"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, TrendingUp, TrendingDown } from "lucide-react";

interface Goal {
  label: string;
  category: string;
  current: number;
  target: number;
  unit: string;
  trend: "up" | "down";
  trendVal: string;
  deadline: string;
}

const goals: Goal[] = [
  { label: "Monthly New Users",        category: "Acquisition", current: 94,   target: 120,  unit: "users",   trend: "up",   trendVal: "+12%", deadline: "Apr 30" },
  { label: "Trial → Paid Conversions", category: "Revenue",     current: 8,    target: 15,   unit: "users",   trend: "up",   trendVal: "+2",   deadline: "Apr 30" },
  { label: "Monthly Revenue",          category: "Revenue",     current: 130000, target: 150000, unit: "₹",  trend: "up",   trendVal: "+4%",  deadline: "Apr 30" },
  { label: "Active Affiliates",        category: "Affiliate",   current: 38,   target: 50,   unit: "partners",trend: "up",   trendVal: "+5",   deadline: "May 15" },
  { label: "Campaign Reach",           category: "Campaigns",   current: 1660, target: 2000, unit: "users",   trend: "up",   trendVal: "+8%",  deadline: "Apr 30" },
  { label: "Churn Rate",               category: "Retention",   current: 2.1,  target: 1.8,  unit: "%",       trend: "down", trendVal: "-0.3%",deadline: "May 31" },
];

const categoryColors: Record<string, string> = {
  Acquisition: "bg-blue-100 text-blue-700",
  Revenue:     "bg-green-100 text-green-700",
  Affiliate:   "bg-amber-100 text-amber-700",
  Campaigns:   "bg-indigo-100 text-indigo-700",
  Retention:   "bg-teal-100 text-teal-700",
};

function formatValue(val: number, unit: string) {
  if (unit === "₹") return `₹${(val / 1000).toFixed(0)}K`;
  if (unit === "%") return `${val}%`;
  return `${val}`;
}

/**
 * GoalTracking component with responsive layout
 * Validates: Requirements 12.1, 12.2
 */
export function GoalTracking() {
  return (
    <Card>
      <CardHeader className="pb-3 p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
          <Target className="h-4 w-4 text-indigo-600" /> Monthly Goal Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {goals.map(goal => {
            // For churn, lower is better
            const lowerBetter = goal.unit === "%";
            const pct = lowerBetter
              ? Math.min(100, Math.max(0, (1 - (goal.current - goal.target) / goal.target) * 100))
              : Math.min(100, (goal.current / goal.target) * 100);
            const onTrack = lowerBetter ? goal.current <= goal.target : pct >= 60;

            return (
              <div key={goal.label} className="p-3 sm:p-4 rounded-xl border bg-white hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{goal.label}</p>
                    <Badge className={`text-xs border-0 mt-0.5 ${categoryColors[goal.category]}`}>
                      {goal.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-medium shrink-0 ml-2">
                    {goal.trend === "up"
                      ? <TrendingUp className="h-3 w-3 text-green-500" />
                      : <TrendingDown className="h-3 w-3 text-green-500" />}
                    <span className="text-green-600">{goal.trendVal}</span>
                  </div>
                </div>

                <div className="flex items-end justify-between mb-1.5">
                  <span className="text-xl sm:text-2xl font-bold text-gray-900">
                    {formatValue(goal.current, goal.unit)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    of {formatValue(goal.target, goal.unit)}
                  </span>
                </div>

                <Progress value={pct} className="h-2 mb-2" />

                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${onTrack ? "text-green-600" : "text-amber-600"}`}>
                    {onTrack ? "✓ On track" : "⚠ Needs attention"}
                  </span>
                  <span className="text-xs text-muted-foreground">Due {goal.deadline}</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
