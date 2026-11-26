"use client";

import { useState } from "react";
import { CampaignsTabs } from "./campaigns-tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, ScatterChart, Scatter, ZAxis,
} from "recharts";
import {
  TrendingUp, TrendingDown, IndianRupee, MousePointerClick,
  Download, Lightbulb, ArrowUpDown, ChevronUp, ChevronDown,
} from "lucide-react";

// ── Data ──────────────────────────────────────────────────────────────────────

const CAMPAIGNS = [
  { id: "C001", name: "Family Security Plan",    channel: "Email",        ctr: 28.0, convRate: 12.5, conversions: 147, spend: 8000,  revenue: 147000, roi: 1737, reach: 4200 },
  { id: "C002", name: "Emergency Planning",      channel: "Social Media", ctr: 22.0, convRate: 10.2, conversions: 191, spend: 12000, revenue: 191000, roi: 1492, reach: 8500 },
  { id: "C003", name: "Legacy Keeper Launch",    channel: "Paid Ads",     ctr: 18.0, convRate: 10.0, conversions: 270, spend: 25000, revenue: 270000, roi: 980,  reach: 15000 },
  { id: "C004", name: "Trial Expiry Nudge",      channel: "Email",        ctr: 31.9, convRate: 21.6, conversions: 22,  spend: 0,     revenue: 22000,  roi: 0,    reach: 320 },
  { id: "C005", name: "Referral Bonus Drive",    channel: "SMS",          ctr: 18.0, convRate: 11.9, conversions: 45,  spend: 5000,  revenue: 45000,  roi: 800,  reach: 2100 },
  { id: "C006", name: "Feature Highlight Series",channel: "Push",         ctr: 14.0, convRate: 9.98, conversions: 95,  spend: 3000,  revenue: 95000,  roi: 3067, reach: 6800 },
];

const monthlyTrend = [
  { month: "Nov", email: 38, social: 55, paid_ads: 72, sms: 18, push: 30 },
  { month: "Dec", month2: "Dec", email: 45, social: 62, paid_ads: 85, sms: 22, push: 38 },
  { month: "Jan", email: 52, social: 70, paid_ads: 95, sms: 25, push: 42 },
  { month: "Feb", email: 58, social: 78, paid_ads: 102, sms: 28, push: 48 },
  { month: "Mar", email: 65, social: 85, paid_ads: 115, sms: 32, push: 55 },
  { month: "Apr", email: 70, social: 95, paid_ads: 125, sms: 38, push: 62 },
];

const roiByChannel = [
  { channel: "Email",        roi: 1737, spend: 8000,  revenue: 147000 },
  { channel: "Social Media", roi: 1492, spend: 12000, revenue: 191000 },
  { channel: "Paid Ads",     roi: 980,  spend: 25000, revenue: 270000 },
  { channel: "SMS",          roi: 800,  spend: 5000,  revenue: 45000 },
  { channel: "Push",         roi: 3067, spend: 3000,  revenue: 95000 },
];

const attributionData = [
  { stage: "Awareness",   email: 4200, social: 8500, paid_ads: 15000, sms: 2100, push: 6800 },
  { stage: "Engagement",  email: 1176, social: 1870, paid_ads: 2700,  sms: 378,  push: 952 },
  { stage: "Conversion",  email: 147,  social: 191,  paid_ads: 270,   sms: 45,   push: 95 },
];

const segmentData = [
  { segment: "Trial Expiring",  conversions: 169, ctr: 30.0, roi: 1600, spend: 8000 },
  { segment: "Paid Users",      conversions: 45,  ctr: 18.0, roi: 800,  spend: 5000 },
  { segment: "Broad Audience",  conversions: 270, ctr: 18.0, roi: 980,  spend: 25000 },
  { segment: "Active Users",    conversions: 95,  ctr: 14.0, roi: 3067, spend: 3000 },
  { segment: "Age 25–45",       conversions: 191, ctr: 22.0, roi: 1492, spend: 12000 },
];

const radarData = [
  { metric: "CTR",         Email: 90, Social: 70, PaidAds: 55, SMS: 55, Push: 42 },
  { metric: "Conv. Rate",  Email: 85, Social: 68, PaidAds: 65, SMS: 78, Push: 65 },
  { metric: "ROI",         Email: 88, Social: 75, PaidAds: 50, SMS: 40, Push: 95 },
  { metric: "Reach",       Email: 28, Social: 57, PaidAds: 100,SMS: 14, Push: 45 },
  { metric: "Engagement",  Email: 80, Social: 72, PaidAds: 60, SMS: 65, Push: 55 },
];

const RECOMMENDATIONS = [
  { campaign: "Push Notifications", insight: "Highest ROI (3067%) with lowest spend. Scale budget from ₹3K to ₹8K to capture more reach.", priority: "high", impact: "+₹2.5L revenue" },
  { campaign: "Trial Expiry Nudge", insight: "Best CTR (31.9%) and conversion rate (21.6%). Increase frequency to 2× per week for expiring users.", priority: "high", impact: "+30 conversions" },
  { campaign: "Paid Ads",           insight: "Highest absolute conversions but lowest ROI (980%). Narrow targeting to reduce CPA.", priority: "medium", impact: "+15% ROI" },
  { campaign: "SMS Channel",        insight: "Underutilised — only 2,100 reach. Expand SMS list to 5,000 for 2× conversion potential.", priority: "medium", impact: "+90 conversions" },
];

type SortKey = "ctr" | "convRate" | "roi" | "conversions" | "name";

const channelColor: Record<string, string> = {
  Email: "#3b82f6", "Social Media": "#8b5cf6", "Paid Ads": "#f97316", SMS: "#22c55e", Push: "#14b8a6",
};

export function CampaignAnalyticsClient() {
  const [period, setPeriod] = useState("month");
  const [sortKey, setSortKey] = useState<SortKey>("roi");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sorted = [...CAMPAIGNS].sort((a, b) => {
    const av = sortKey === "name" ? a.name : a[sortKey];
    const bv = sortKey === "name" ? b.name : b[sortKey];
    if (av < bv) return sortDir === "asc" ? -1 : 1;
    if (av > bv) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const totalRevenue    = CAMPAIGNS.reduce((s, c) => s + c.revenue, 0);
  const totalSpend      = CAMPAIGNS.reduce((s, c) => s + c.spend, 0);
  const totalConversions= CAMPAIGNS.reduce((s, c) => s + c.conversions, 0);
  const avgCtr          = (CAMPAIGNS.reduce((s, c) => s + c.ctr, 0) / CAMPAIGNS.length).toFixed(1);
  const overallRoi      = totalSpend > 0 ? Math.round(((totalRevenue - totalSpend) / totalSpend) * 100) : 0;

  const handleExport = () => {
    const csv = [
      ["Campaign","Channel","CTR %","Conv. Rate %","Conversions","Spend","Revenue","ROI %"],
      ...CAMPAIGNS.map(c => [c.name, c.channel, c.ctr, c.convRate, c.conversions, c.spend, c.revenue, c.roi]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "campaign-analytics.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-40" />}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-sm text-gray-500 mt-0.5">In-depth campaign effectiveness, ROI, and attribution analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        </div>
      </div>

      <CampaignsTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Total Revenue",   value: `₹${(totalRevenue/100000).toFixed(1)}L`, icon: IndianRupee,       color: "text-green-600",  bg: "bg-green-50" },
          { label: "Total Spend",     value: `₹${(totalSpend/1000).toFixed(0)}K`,     icon: IndianRupee,       color: "text-red-600",    bg: "bg-red-50" },
          { label: "Overall ROI",     value: `${overallRoi}%`,                         icon: TrendingUp,        color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Total Conversions",value: totalConversions,                        icon: TrendingUp,        color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Avg CTR",         value: `${avgCtr}%`,                             icon: MousePointerClick, color: "text-amber-600",  bg: "bg-amber-50" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`p-2 rounded-lg ${k.bg}`}><Icon className={`h-4 w-4 ${k.color}`} /></div>
                <div>
                  <p className={`text-xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-xs text-muted-foreground">{k.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Monthly Conversions by Channel</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="email"    name="Email"        stroke="#3b82f6" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="social"   name="Social Media" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="paid_ads" name="Paid Ads"     stroke="#f97316" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="sms"      name="SMS"          stroke="#22c55e" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="push"     name="Push"         stroke="#14b8a6" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">ROI by Channel</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={roiByChannel} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="channel" tick={{ fontSize: 10 }} />
                <YAxis tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v: number, name: string) => name === "roi" ? `${v}%` : `₹${v.toLocaleString("en-IN")}`} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="roi" name="ROI %" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Conversion Attribution by Stage</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={attributionData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="email"    name="Email"        fill="#3b82f6" stackId="a" />
                <Bar dataKey="social"   name="Social Media" fill="#8b5cf6" stackId="a" />
                <Bar dataKey="paid_ads" name="Paid Ads"     fill="#f97316" stackId="a" />
                <Bar dataKey="sms"      name="SMS"          fill="#22c55e" stackId="a" />
                <Bar dataKey="push"     name="Push"         fill="#14b8a6" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Channel Performance Radar</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                <Radar name="Email"  dataKey="Email"   stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.12} strokeWidth={2} />
                <Radar name="Social" dataKey="Social"  stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.12} strokeWidth={2} />
                <Radar name="Push"   dataKey="Push"    stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.12} strokeWidth={2} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Tooltip formatter={(v: number) => `${v}%`} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Segmentation analysis */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Segmentation Analysis</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-semibold">Audience Segment</th>
                  <th className="px-4 py-3 text-left font-semibold">Conversions</th>
                  <th className="px-4 py-3 text-left font-semibold">CTR %</th>
                  <th className="px-4 py-3 text-left font-semibold">ROI %</th>
                  <th className="px-4 py-3 text-left font-semibold">Spend</th>
                  <th className="px-4 py-3 text-left font-semibold">Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {segmentData.sort((a, b) => b.roi - a.roi).map(s => {
                  const efficiency = s.spend > 0 ? Math.round(s.conversions / (s.spend / 1000)) : s.conversions;
                  return (
                    <tr key={s.segment} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-semibold text-gray-900">{s.segment}</td>
                      <td className="px-4 py-3 text-sm font-bold text-blue-600">{s.conversions}</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${s.ctr >= 25 ? "text-green-600" : s.ctr >= 18 ? "text-amber-600" : "text-red-600"}`}>{s.ctr}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${s.roi >= 1500 ? "text-green-600" : s.roi >= 800 ? "text-amber-600" : "text-gray-700"}`}>
                          {s.roi > 0 ? `${s.roi}%` : "Organic"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {s.spend > 0 ? `₹${s.spend.toLocaleString("en-IN")}` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`text-xs border-0 ${efficiency >= 20 ? "bg-green-100 text-green-700" : efficiency >= 10 ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}>
                          {efficiency} conv/₹K
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Comparative performance table */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Comparative Campaign Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-semibold">Campaign</th>
                  <th className="px-4 py-3 text-left font-semibold">Channel</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="ctr" label="CTR" /></th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="convRate" label="Conv. Rate" /></th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="conversions" label="Conversions" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Revenue</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="roi" label="ROI" /></th>
                  <th className="px-4 py-3 text-left font-semibold">vs Avg CTR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sorted.map(c => {
                  const avgCtrNum = parseFloat(avgCtr);
                  const diff = c.ctr - avgCtrNum;
                  return (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                        <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className="text-xs border-0" style={{ backgroundColor: channelColor[c.channel] + "20", color: channelColor[c.channel] }}>
                          {c.channel}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${c.ctr >= 25 ? "text-green-600" : c.ctr >= 18 ? "text-amber-600" : "text-red-600"}`}>{c.ctr}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${c.convRate >= 15 ? "text-green-600" : c.convRate >= 10 ? "text-amber-600" : "text-red-600"}`}>{c.convRate}%</span>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-gray-900">{c.conversions}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">₹{(c.revenue/1000).toFixed(0)}K</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${c.roi >= 1500 ? "text-green-600" : c.roi >= 800 ? "text-amber-600" : c.roi > 0 ? "text-gray-700" : "text-muted-foreground"}`}>
                          {c.roi > 0 ? `${c.roi}%` : "Organic"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className={`flex items-center gap-1 text-xs font-semibold ${diff >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {diff >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                          {diff >= 0 ? "+" : ""}{diff.toFixed(1)}%
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Optimization recommendations */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" /> Optimization Recommendations
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RECOMMENDATIONS.map(r => (
              <div key={r.campaign} className={`p-3 rounded-xl border ${r.priority === "high" ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-900">{r.campaign}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge className={`text-xs border-0 ${r.priority === "high" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{r.priority}</Badge>
                    <Badge variant="outline" className="text-xs">{r.impact}</Badge>
                  </div>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">{r.insight}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
