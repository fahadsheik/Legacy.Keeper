"use client";

import { useState, useMemo } from "react";
import { OpsReportsSubTabs } from "./ops-reports-sub-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  UserPlus, TrendingUp, Users, Download, BarChart2,
  Network, ArrowUpDown, ChevronUp, ChevronDown,
} from "lucide-react";

type TopChannel = "Organic" | "Affiliate" | "Paid Ads";

interface GrowthRow {
  month: string; period: "monthly" | "quarterly";
  newUsers: number; totalUsers: number; retention: number;
  churn: number; topChannel: TopChannel;
  organic: number; affiliate: number; paidAds: number;
  growthRate: number;
}

const MONTHLY_DATA: GrowthRow[] = [
  { month: "Nov 2024", period: "monthly", newUsers: 120, totalUsers: 820,  retention: 85, churn: 3.2, topChannel: "Organic",   organic: 55, affiliate: 42, paidAds: 23, growthRate: 6.2 },
  { month: "Dec 2024", period: "monthly", newUsers: 135, totalUsers: 940,  retention: 86, churn: 3.0, topChannel: "Affiliate", organic: 52, affiliate: 58, paidAds: 25, growthRate: 7.1 },
  { month: "Jan 2025", period: "monthly", newUsers: 150, totalUsers: 1070, retention: 85, churn: 2.9, topChannel: "Organic",   organic: 68, affiliate: 52, paidAds: 30, growthRate: 7.8 },
  { month: "Feb 2025", period: "monthly", newUsers: 160, totalUsers: 1210, retention: 87, churn: 2.7, topChannel: "Affiliate", organic: 62, affiliate: 72, paidAds: 26, growthRate: 8.2 },
  { month: "Mar 2025", period: "monthly", newUsers: 170, totalUsers: 1360, retention: 90, churn: 2.5, topChannel: "Paid Ads",  organic: 65, affiliate: 68, paidAds: 37, growthRate: 8.8 },
  { month: "Apr 2025", period: "monthly", newUsers: 150, totalUsers: 1490, retention: 91, churn: 2.3, topChannel: "Affiliate", organic: 58, affiliate: 65, paidAds: 27, growthRate: 8.0 },
];

const QUARTERLY_DATA: GrowthRow[] = [
  { month: "Q3 FY24", period: "quarterly", newUsers: 280, totalUsers: 620,  retention: 82, churn: 4.1, topChannel: "Organic",   organic: 140, affiliate: 95,  paidAds: 45,  growthRate: 5.8 },
  { month: "Q4 FY24", period: "quarterly", newUsers: 355, totalUsers: 940,  retention: 85, churn: 3.5, topChannel: "Affiliate", organic: 155, affiliate: 148, paidAds: 52,  growthRate: 7.2 },
  { month: "Q1 FY25", period: "quarterly", newUsers: 480, totalUsers: 1360, retention: 88, churn: 2.8, topChannel: "Affiliate", organic: 195, affiliate: 192, paidAds: 93,  growthRate: 8.3 },
  { month: "Q2 FY25", period: "quarterly", newUsers: 150, totalUsers: 1490, retention: 91, churn: 2.3, topChannel: "Affiliate", organic: 58,  affiliate: 65,  paidAds: 27,  growthRate: 8.0 },
];

const WEEKLY_DATA: GrowthRow[] = [
  { month: "Apr W1", period: "monthly", newUsers: 32, totalUsers: 1340, retention: 90, churn: 2.4, topChannel: "Affiliate", organic: 12, affiliate: 14, paidAds: 6, growthRate: 7.8 },
  { month: "Apr W2", period: "monthly", newUsers: 38, totalUsers: 1378, retention: 91, churn: 2.3, topChannel: "Organic",   organic: 16, affiliate: 15, paidAds: 7, growthRate: 8.1 },
  { month: "Apr W3", period: "monthly", newUsers: 35, totalUsers: 1413, retention: 91, churn: 2.3, topChannel: "Affiliate", organic: 13, affiliate: 16, paidAds: 6, growthRate: 7.9 },
  { month: "Apr W4", period: "monthly", newUsers: 45, totalUsers: 1458, retention: 92, churn: 2.2, topChannel: "Affiliate", organic: 17, affiliate: 20, paidAds: 8, growthRate: 8.4 },
];

const channelConfig: Record<TopChannel, string> = {
  Organic:   "bg-green-100 text-green-700",
  Affiliate: "bg-orange-100 text-orange-700",
  "Paid Ads":"bg-blue-100 text-blue-700",
};

type SortKey = "month" | "newUsers" | "retention" | "growthRate";

export function UserGrowthClient() {
  const [period, setPeriod] = useState<"weekly" | "monthly" | "quarterly">("monthly");
  const [filterChannel, setFilterChannel] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("month");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const rawData = period === "weekly" ? WEEKLY_DATA : period === "quarterly" ? QUARTERLY_DATA : MONTHLY_DATA;

  const filtered = useMemo(() => {
    let list = [...rawData];
    if (filterChannel !== "all") {
      list = list.filter(r => {
        if (filterChannel === "Affiliate") return r.affiliate >= r.organic && r.affiliate >= r.paidAds;
        if (filterChannel === "Organic")   return r.organic >= r.affiliate && r.organic >= r.paidAds;
        return r.paidAds >= r.organic && r.paidAds >= r.affiliate;
      });
    }
    list.sort((a, b) => {
      const av = sortKey === "month" ? a.month : a[sortKey];
      const bv = sortKey === "month" ? b.month : b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [rawData, filterChannel, sortKey, sortDir]);

  const latest = MONTHLY_DATA[MONTHLY_DATA.length - 1];
  const totalUsers = latest.totalUsers;
  const growthRate = latest.growthRate;
  const retention  = latest.retention;

  const handleExport = () => {
    const csv = [
      ["Month","New Users","Total Users","Retention %","Churn %","Top Channel","Organic","Affiliate","Paid Ads","Growth Rate %"],
      ...rawData.map(r => [r.month, r.newUsers, r.totalUsers, r.retention, r.churn, r.topChannel, r.organic, r.affiliate, r.paidAds, r.growthRate]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "user-growth.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("asc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-40" />}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-sm text-gray-500 mt-0.5">User growth, acquisition channels, and retention trends</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={v => setPeriod(v as any)}>
            <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <OpsReportsSubTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "New Users",   value: latest.newUsers, icon: UserPlus,  color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Growth Rate", value: `${growthRate}%`,icon: TrendingUp, color: "text-green-600",  bg: "bg-green-50" },
          { label: "Retention",   value: `${retention}%`, icon: Users,     color: "text-purple-600", bg: "bg-purple-50" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${k.bg}`}><Icon className={`h-5 w-5 ${k.color}`} /></div>
                <div>
                  <p className={`text-2xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-sm text-muted-foreground">{k.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90">
          <BarChart2 className="h-3.5 w-3.5" /> Generate Report
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Data
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Network className="h-3.5 w-3.5" /> Segment by Channel
        </Button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">User Growth — Total vs New Users</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={rawData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="totalUsers" name="Total Users" stroke="#6366f1" fill="url(#totalGrad)" strokeWidth={2} />
                <Bar dataKey="newUsers" name="New Users" fill="#22c55e" radius={[3, 3, 0, 0]} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">New Users by Acquisition Channel</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={rawData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="organic"   name="Organic"   fill="#22c55e" stackId="a" />
                <Bar dataKey="affiliate" name="Affiliate" fill="#f97316" stackId="a" />
                <Bar dataKey="paidAds"   name="Paid Ads"  fill="#3b82f6" stackId="a" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Retention & churn line chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3">Retention Rate & Churn Rate Trend</p>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={rawData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" domain={[80, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 6]} tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Line yAxisId="left"  type="monotone" dataKey="retention" name="Retention %" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
              <Line yAxisId="right" type="monotone" dataKey="churn"     name="Churn %"     stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Filters + table */}
      <div className="bg-white border rounded-xl p-3 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
            <SelectTrigger className="h-8 text-xs w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month (Chronological)</SelectItem>
              <SelectItem value="newUsers">New Users (High–Low)</SelectItem>
              <SelectItem value="retention">Retention Rate (High–Low)</SelectItem>
              <SelectItem value="growthRate">Growth Rate (High–Low)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Channel:</span>
          <Select value={filterChannel} onValueChange={setFilterChannel}>
            <SelectTrigger className={`h-8 text-xs w-36 ${filterChannel !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Channels</SelectItem>
              <SelectItem value="Affiliate">Affiliate</SelectItem>
              <SelectItem value="Organic">Organic</SelectItem>
              <SelectItem value="Paid Ads">Paid Ads</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground ml-auto">{filtered.length} rows</span>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="month" label="Month" /></th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="newUsers" label="New Users" /></th>
              <th className="px-4 py-3 text-left font-semibold">Total Users</th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="growthRate" label="Growth Rate" /></th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="retention" label="Retention" /></th>
              <th className="px-4 py-3 text-left font-semibold">Churn</th>
              <th className="px-4 py-3 text-left font-semibold">Channel Breakdown</th>
              <th className="px-4 py-3 text-left font-semibold">Top Channel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(r => (
              <tr key={r.month} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">{r.month}</td>
                <td className="px-4 py-3">
                  <span className="text-sm font-bold text-blue-600">{r.newUsers}</span>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{r.totalUsers.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-bold ${r.growthRate >= 8 ? "text-green-600" : r.growthRate >= 6 ? "text-amber-600" : "text-red-600"}`}>
                    +{r.growthRate}%
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-bold ${r.retention >= 90 ? "text-green-600" : r.retention >= 85 ? "text-amber-600" : "text-red-600"}`}>
                    {r.retention}%
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-medium ${r.churn <= 2.5 ? "text-green-600" : r.churn <= 3.5 ? "text-amber-600" : "text-red-600"}`}>
                    {r.churn}%
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="text-green-600 font-medium">{r.organic} org</span>
                    <span className="text-orange-600 font-medium">{r.affiliate} aff</span>
                    <span className="text-blue-600 font-medium">{r.paidAds} paid</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge className={`text-xs border-0 ${channelConfig[r.topChannel]}`}>{r.topChannel}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
          {filtered.length} period{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
