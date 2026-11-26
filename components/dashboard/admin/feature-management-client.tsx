"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Zap, ToggleLeft, ToggleRight, TrendingUp, Flag, BarChart3,
  ChevronUp, ChevronDown, Search, Calendar, Shield, Users, CreditCard,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EnableDisableModal } from "./enable-disable-modal";
import { RollOutUpdatesModal } from "./rollout-updates-modal";
import { ManageFeatureFlagsModal } from "./manage-feature-flags-modal";
import { ViewUsageAnalyticsModal } from "./view-usage-analytics-modal";

type Feature = {
  id: string;
  name: string;
  description?: string;
  status: string;
  usage_rate?: number;
  category?: string;
  ab_test_group?: string;
  created: string;
  updated: string;
};

type SortKey = "name" | "usage_rate" | "updated";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "access", label: "Access Controls", href: "/admin/dashboard/access-controls" },
  { key: "features", label: "Feature Management", href: "/admin/dashboard/feature-management" },
  { key: "maintenance", label: "Maintenance", href: "/admin/dashboard/maintenance" },
];

function statusBadge(status: string) {
  const s = status.toLowerCase();
  const map: Record<string, string> = {
    enabled: "bg-green-100 text-green-700",
    disabled: "bg-gray-100 text-gray-600",
    beta: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[s] || map.disabled}`}>
      {status}
    </span>
  );
}

function categoryIcon(category?: string) {
  const cat = (category || "").toLowerCase();
  if (cat.includes("security")) return <Shield className="h-4 w-4 text-red-600" />;
  if (cat.includes("user") || cat.includes("mgmt")) return <Users className="h-4 w-4 text-blue-600" />;
  if (cat.includes("billing")) return <CreditCard className="h-4 w-4 text-green-600" />;
  return <Zap className="h-4 w-4 text-gray-400" />;
}

export function FeatureManagementClient({
  features,
  featuresEnabled,
  featuresInBeta,
  lastUpdate,
}: {
  features: Feature[];
  featuresEnabled: number;
  featuresInBeta: number;
  lastUpdate: string;
}) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("updated");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [abTestFilter, setAbTestFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [enableDisableFeature, setEnableDisableFeature] = useState<Feature | null>(null);
  const [rolloutFeature, setRolloutFeature] = useState<Feature | null>(null);
  const [manageFlagsFeature, setManageFlagsFeature] = useState<Feature | null>(null);
  const [analyticsFeature, setAnalyticsFeature] = useState<Feature | null>(null);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const filtered = useMemo(() => {
    let list = [...features];

    if (statusFilter !== "all") {
      list = list.filter((f) => f.status.toLowerCase() === statusFilter);
    }

    if (categoryFilter !== "all") {
      list = list.filter((f) => (f.category || "").toLowerCase().includes(categoryFilter));
    }

    if (abTestFilter !== "all") {
      list = list.filter((f) => (f.ab_test_group || "").toLowerCase() === abTestFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          (f.description || "").toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      let av: any = "";
      let bv: any = "";
      if (sortKey === "name") {
        av = a.name;
        bv = b.name;
      } else if (sortKey === "usage_rate") {
        av = a.usage_rate || 0;
        bv = b.usage_rate || 0;
      } else {
        av = a.updated;
        bv = b.updated;
      }
      if (typeof av === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      return sortDir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });

    return list;
  }, [features, statusFilter, categoryFilter, abTestFilter, search, sortKey, sortDir]);

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (
      sortDir === "asc" ? (
        <ChevronUp className="inline h-3 w-3 ml-1" />
      ) : (
        <ChevronDown className="inline h-3 w-3 ml-1" />
      )
    ) : null;

  const handleSuccess = () => {
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Feature Management</h1>
        <p className="text-sm text-gray-500 mt-1">
          Control feature flags, rollouts, and A/B testing
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "features"
                ? "border-[#0a2642] text-[#0a2642]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-full">
              <Zap className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Features Enabled</p>
              <p className="text-2xl font-bold text-gray-900">{featuresEnabled}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <Flag className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Features in Beta</p>
              <p className="text-2xl font-bold text-gray-900">{featuresInBeta}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <Calendar className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Last Update</p>
              <p className="text-2xl font-bold text-gray-900">{lastUpdate || "N/A"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search features..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                onClick={() => setEnableDisableFeature({} as Feature)}
              >
                <ToggleLeft className="h-3.5 w-3.5" /> Enable/Disable Features
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                onClick={() => setRolloutFeature({} as Feature)}
              >
                <TrendingUp className="h-3.5 w-3.5" /> Roll Out Updates
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                onClick={() => setManageFlagsFeature({} as Feature)}
              >
                <Flag className="h-3.5 w-3.5" /> Manage Feature Flags
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                onClick={() => setAnalyticsFeature({} as Feature)}
              >
                <BarChart3 className="h-3.5 w-3.5" /> View Usage Analytics
              </Button>
            </div>
          </div>

          {/* Sorting Options */}
          <div className="px-5 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-xs font-semibold text-gray-700 mb-2">Sorting Options:</p>
            <div className="flex flex-wrap gap-2 text-xs text-gray-600">
              <button
                onClick={() => toggleSort("name")}
                className="hover:text-gray-900 flex items-center gap-1"
              >
                1. Feature Name (A-Z/Z-A) {sortKey === "name" && <SortIcon col="name" />}
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={() => toggleSort("usage_rate")}
                className="hover:text-gray-900 flex items-center gap-1"
              >
                2. Usage Rate (High-Low) {sortKey === "usage_rate" && <SortIcon col="usage_rate" />}
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={() => toggleSort("updated")}
                className="hover:text-gray-900 flex items-center gap-1"
              >
                3. Last Updated (Recent-Old) {sortKey === "updated" && <SortIcon col="updated" />}
              </button>
            </div>
          </div>

          {/* Filtering Options */}
          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-xs font-semibold text-gray-700 w-full mb-1">
              Filtering Options:
            </p>
            {[
              {
                label: "1. Status",
                value: statusFilter,
                set: setStatusFilter,
                options: [
                  ["all", "All Status"],
                  ["enabled", "Enabled"],
                  ["disabled", "Disabled"],
                  ["beta", "Beta"],
                ],
              },
              {
                label: "2. Feature Category",
                value: categoryFilter,
                set: setCategoryFilter,
                options: [
                  ["all", "All Categories"],
                  ["security", "Security"],
                  ["user", "User Management"],
                  ["billing", "Billing"],
                ],
              },
              {
                label: "3. A/B Test Group",
                value: abTestFilter,
                set: setAbTestFilter,
                options: [
                  ["all", "All Groups"],
                  ["control", "Control"],
                  ["variant", "Variant"],
                ],
              },
            ].map(({ label, value, set, options }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium whitespace-nowrap">
                  {label}:
                </span>
                <Select value={value} onValueChange={set}>
                  <SelectTrigger className="h-8 text-xs w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {options.map(([v, l]) => (
                      <SelectItem key={v} value={v}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-medium">Feature Name</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Usage Rate</th>
                  <th className="px-4 py-3 text-left font-medium">Last Updated</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-gray-400 text-sm">
                      No features found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((feature) => (
                    <tr key={feature.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {categoryIcon(feature.category)}
                          <div>
                            <p className="font-medium text-gray-900 text-xs">
                              {feature.name}
                            </p>
                            {feature.description && (
                              <p className="text-xs text-gray-500">
                                {feature.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{statusBadge(feature.status)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[80px]">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{
                                width: `${feature.usage_rate || 0}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-gray-600 font-medium">
                            {feature.usage_rate || 0}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(feature.updated).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-gray-600 capitalize">
                          {feature.category || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEnableDisableFeature(feature)}
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                            title="Enable/Disable"
                          >
                            {feature.status === "enabled" ? (
                              <ToggleRight className="h-4 w-4 text-green-600" />
                            ) : (
                              <ToggleLeft className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => setManageFlagsFeature(feature)}
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                            title="Manage Flags"
                          >
                            <Flag className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setAnalyticsFeature(feature)}
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                            title="View Analytics"
                          >
                            <BarChart3 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {features.length} features
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <EnableDisableModal
        feature={enableDisableFeature}
        open={!!enableDisableFeature}
        onClose={() => setEnableDisableFeature(null)}
        onSuccess={handleSuccess}
      />
      <RollOutUpdatesModal
        feature={rolloutFeature}
        open={!!rolloutFeature}
        onClose={() => setRolloutFeature(null)}
        onSuccess={handleSuccess}
      />
      <ManageFeatureFlagsModal
        feature={manageFlagsFeature}
        open={!!manageFlagsFeature}
        onClose={() => setManageFlagsFeature(null)}
        onSuccess={handleSuccess}
      />
      <ViewUsageAnalyticsModal
        feature={analyticsFeature}
        open={!!analyticsFeature}
        onClose={() => setAnalyticsFeature(null)}
      />
    </div>
  );
}
