"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Clock, Star, CheckCircle, Target } from "lucide-react";

const metrics = [
  { label: "Tickets Resolved Today", value: 12, target: 20, unit: "", icon: CheckCircle, color: "text-green-600" },
  { label: "Avg Resolution Time",    value: 28, target: 45, unit: "min", icon: Clock,        color: "text-blue-600", lowerBetter: true },
  { label: "CSAT Score",             value: 4.8, target: 5, unit: "/5", icon: Star,         color: "text-amber-600" },
  { label: "First Response Time",    value: 4,  target: 10, unit: "min", icon: TrendingUp,   color: "text-purple-600", lowerBetter: true },
];

const weeklyGoal = { resolved: 58, target: 100 };

export function PersonalMetrics() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Target className="h-4 w-4 text-purple-600" /> My Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {metrics.map(m => {
          const Icon = m.icon;
          const pct = m.lowerBetter
            ? Math.min(100, Math.max(0, (1 - (m.value / m.target)) * 100 + 50))
            : Math.min(100, (m.value / m.target) * 100);
          return (
            <div key={m.label} className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`h-3.5 w-3.5 ${m.color}`} />
                  <span className="text-sm text-gray-700">{m.label}</span>
                </div>
                <span className={`text-sm font-bold ${m.color}`}>{m.value}{m.unit}</span>
              </div>
              <Progress value={pct} className="h-1.5" />
            </div>
          );
        })}

        <div className="pt-2 border-t">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-700">Weekly Goal</span>
            <span className="text-sm font-bold text-indigo-600">{weeklyGoal.resolved} / {weeklyGoal.target}</span>
          </div>
          <Progress value={(weeklyGoal.resolved / weeklyGoal.target) * 100} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1">{weeklyGoal.target - weeklyGoal.resolved} more to hit weekly target</p>
        </div>
      </CardContent>
    </Card>
  );
}
