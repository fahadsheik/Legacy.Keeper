"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Users, Calendar } from "lucide-react";

type Feature = {
  id: string;
  name: string;
};

type Analytics = {
  totalUsers: number;
  activeUsers: number;
  usageRate: number;
  trend: string;
  lastWeekUsage: number[];
};

export function ViewUsageAnalyticsModal({
  feature,
  open,
  onClose,
}: {
  feature: Feature | null;
  open: boolean;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    if (feature && open) {
      fetchAnalytics();
    }
  }, [feature, open]);

  const fetchAnalytics = async () => {
    if (!feature) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/admin/features/analytics?featureId=${feature.id}`);
      const result = await response.json();

      if (response.ok) {
        setAnalytics(result.analytics || null);
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Usage Analytics
          </DialogTitle>
          <DialogDescription>
            Analytics for feature: <span className="font-semibold">{feature?.name}</span>
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0a2642]" />
          </div>
        ) : analytics ? (
          <div className="space-y-4">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span className="text-xs text-gray-500 font-medium">Total Users</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{analytics.totalUsers}</p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-xs text-gray-500 font-medium">Active Users</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{analytics.activeUsers}</p>
              </div>
            </div>

            {/* Usage Rate */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-700">Usage Rate</span>
                <span className="text-sm font-bold text-gray-900">{analytics.usageRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all"
                  style={{ width: `${analytics.usageRate}%` }}
                />
              </div>
            </div>

            {/* Trend */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">7-Day Trend</span>
              </div>
              <div className="flex items-end gap-1 h-24">
                {analytics.lastWeekUsage.map((value, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-blue-500 rounded-t"
                      style={{ height: `${(value / Math.max(...analytics.lastWeekUsage)) * 100}%` }}
                    />
                    <span className="text-xs text-gray-400 mt-1">{value}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>7 days ago</span>
                <span>Today</span>
              </div>
            </div>

            {/* Trend Direction */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <span className="font-semibold">Trend:</span> {analytics.trend}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <BarChart3 className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No analytics data available</p>
          </div>
        )}

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
