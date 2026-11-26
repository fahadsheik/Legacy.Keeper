"use client";

import { ResponsiveGrid } from "@/components/layout/responsive-grid";
import { AcquisitionMetrics } from "./home/acquisition-metrics";
import { CampaignPerformance } from "./home/campaign-performance";
import { AffiliateActivity } from "./home/affiliate-activity";
import { TaskPriority } from "./home/task-priority";
import { GoalTracking } from "./home/goal-tracking";
import { QuickStats } from "./home/quick-stats";

/**
 * OperationsHomeClient component with responsive layout
 * Validates: Requirements 12.1, 12.2
 */
export function OperationsHomeClient() {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Operations Overview</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* Top KPIs */}
      <QuickStats />

      {/* Row 1 — Acquisition + Campaign */}
      <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 2 }} gap="md">
        <AcquisitionMetrics />
        <CampaignPerformance />
      </ResponsiveGrid>

      {/* Row 2 — Affiliate + Tasks */}
      <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 2 }} gap="md">
        <AffiliateActivity />
        <TaskPriority />
      </ResponsiveGrid>

      {/* Row 3 — Goal Tracking full width */}
      <GoalTracking />
    </div>
  );
}
