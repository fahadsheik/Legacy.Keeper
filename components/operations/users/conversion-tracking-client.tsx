"use client";

import { useState, useMemo } from "react";
import { UserMgmtTabs } from "./user-mgmt-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  TrendingUp, TrendingDown, Download, BarChart2, Zap,
  ArrowDown, ArrowUpDown, ChevronUp, ChevronDown, Lightbulb,
} from "lucide-react";

interface FunnelStage {
  stage: string; users: number; dropoffRate: string | null;
  dropoffCount: number | null; convRate: string | null; color: string;
}

const FUNNEL_STAGES: FunnelStage[] = [
  { stage: "Visitors",      users: 1200, dropoffRate: null,    dropoffCount: null, convRate: null,    color: "#6366f1" },
  { stage: "Sign-ups",      users: 150,  dropoffRate: "87.5%", dropoffCount: 1050, convRate: "12.5%", color: "#3b82f6" },
  { stage: "Active Trials", users: 83,   dropoffRate: "44.7%", dropoffCount: 67,   convRate: "55.3%", color: "#f59e0b" },
  { stage: "Paid Converts", users: 42,   dropoffRate: "49.4%", dropoffCount: 41,   convRate: "50.6%", color: "#22c55e" },
];

const monthlyConvData = [
  { month: "Nov", signupConv: 10.2, trialConv: 42.0, paidConv: 38.0 },
  { month: "Dec", signupConv: 11.5, trialConv: 44.0, paidConv: 40.0 },
  { month: "Jan", signupConv: 12.0, trialConv: 48.0, paidConv: 44.0 },
  { month: "Feb", signupConv: 11.8, trialConv: 50.0, paidConv: 46.0 },
  { month: "Mar", signupConv: 12.2, trialConv: 52.0, paidConv: 48.0 },
  { month: "Apr", signupConv: 12.5, trialConv: 55.3, paidConv: 50.6 },
];

interface SegmentRow {
  segment: string; segmentType: "source" | "campaign" | "plan";
  signups: number; trials: number; paid: number;
  signupConv: number; paidConv: number; trend: "up" | "down" | "stable";
}

const SEGMENTS: SegmentRow[] = [
  { segment: "Affiliate",          segmentType: "source",   signups: 72,  trials: 45, paid: 22, signupConv: 15.0, paidConv: 48.9, trend: "up" },
  { segment: "Organic",            segmentType: "source",   signups: 58,  trials: 28, paid: 14, signupConv: 11.2, paidConv: 50.0, trend: "up" },
  { segment: "Paid Ads",           segmentType: "source",   signups: 20,  trials: 10, paid: 6,  signupConv: 10.0, paidConv: 60.0, trend: "stable" },
  { segment: "Trial Expiry Nudge", segmentType: "campaign", signups: 102, trials: 22, paid: 22, signupConv: 31.9, paidConv: 100,  trend: "up" },
  { segment: "Family Security",    segmentType: "campaign", signups: 147, trials: 80, paid: 40, signupConv: 3.5,  paidConv: 50.0, trend: "up" },
  { segment: "Basic Plan",         segmentType: "plan",     signups: 80,  trials: 50, paid: 20, signupConv: 0,    paidConv: 40.0, trend: "stable" },
  { segment: "Paid Plan",          segmentType: "plan",     signups: 42,  trials: 0,  paid: 42, signupConv: 0,    paidConv: 100,  trend: "up" },
];

const RECOMMENDATIONS = [
  { issue: "Visitor → Sign-up drop-off (87.5%)", rec: "Improve landing page CTA and reduce form fields. A/B test headline copy.", priority: "high" },
  { issue: "Trial → Paid drop-off (49.4%)",      rec: "Send targeted nudge emails at day 7 and day 12. Offer 20% discount for early conversion.", priority: "high" },
  { issue: "Affiliate channel outperforms",       rec: "Increase affiliate commission from 10% to 12% to attract more high-quality affiliates.", priority: "medium" },
  { issue: "Paid Ads low sign-up rate (10%)",     rec: "Review ad targeting. Narrow to 28–45 age group with family intent.", priority: "medium" },
];

type SortKey = "stage" | "users" | "dropoffRate";
type SegmentFilter = "all" | "source" | "campaign" | "plan";

export function ConversionTrackingClient() {
  const [sortKey, setSortKey] = useState<SortKey>("stage");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [segmentFilter, setSegmentFilter] = useState<SegmentFilter>("all");
  const [periodFilter, setPeriodFilter] = useState("month");

  const sortedStages = useMemo(() => {
    return [...FUNNEL_STAGES].sort((a, b) => {
      if (sortKey === "stage") {
        const order = ["Visitors", "Sign-ups", "Active Trials", "Paid Converts"];
        return sortDir === "asc" ? order.indexOf(a.stage) - order.indexOf(b.stage) : order.indexOf(b.stage) - order.indexOf(a.stage);
      }
      if (sortKey === "users") return sortDir === "asc" ? a.users - b.users : b.users - a.users;
      const ar = parseFloat(a.dropoffRate ?? "0"); const br = parseFloat(b.dropoffRate ?? "0");
      return sortDir === "asc" ? ar - br : br - ar;
    });
  }, [sortKey, sortDir]);

  const filteredSegments = segmentFilter === "all" ? SEGMENTS : SEGMENTS.filter(s => s.segmentType === segmentFilter);

  const handleExport = () => {
    const csv = [
      ["Stage","Users Count","Drop-off Rate","Drop-off Count","Conv. Rate"],
      ...FUNNEL_STAGES.map(s => [s.stage, s.users, s.dropoffRate ?? "N/A", s.dropoffCount ?? "N/A", s.convRate ?? "N/A"]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "conversion-tracking.csv"; a.click();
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Conversion Tracking</h1>
        <p className="text-sm text-gray-500 mt-0.5">Full-funnel analysis from visitors to paid customers</p>
      </div>

      <UserMgmtTabs />

      {/* Funnel summary banner */}
      <Card className="border-[#0a2642]/20 bg-[#0a2642]/5">
        <CardContent className="p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Conversion Funnel</p>
          <div className="flex items-center gap-3 flex-wrap">
            {FUNNEL_STAGES.map((s, i) => (
              <div key={s.stage} className="flex items-center gap-3">
                <div className="text-center">
                  <p className="text-2xl font-bold" style={{ color: s.color }}>{s.users.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">{s.stage}</p>
                </div>
                {i < FUNNEL_STAGES.length - 1 && (
                  <div className="flex flex-col items-center">
                    <ArrowDown className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs text-red-500 font-medium">-{FUNNEL_STAGES[i + 1].dropoffRate}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90">
          <BarChart2 className="h-3.5 w-3.5" /> View Funnel Report
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Conversion Data
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Zap className="h-3.5 w-3.5" /> Run Optimization Analysis
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Period:</span>
          <Select value={periodFilter} onValueChange={setPeriodFilter}>
            <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visual funnel bars */}
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-4">Funnel Visualization</p>
            <div className="space-y-3">
              {FUNNEL_STAGES.map((s, i) => {
                const pct = (s.users / FUNNEL_STAGES[0].users) * 100;
                return (
                  <div key={s.stage}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-700">{s.stage}</span>
                      <span className="text-xs font-bold" style={{ color: s.color }}>{s.users.toLocaleString()}</span>
                    </div>
                    <div className="relative h-8 bg-gray-100 rounded-lg overflow-hidden">
                      <div className="h-full rounded-lg flex items-center px-3"
                        style={{ width: `${Math.max(pct, 5)}%`, backgroundColor: s.color }}>
                        <span className="text-white text-xs font-bold">{pct.toFixed(1)}%</span>
                      </div>
                    </div>
                    {i < FUNNEL_STAGES.length - 1 && (
                      <div className="flex items-center gap-1 mt-1 ml-1">
                        <ArrowDown className="h-3 w-3 text-red-400" />
                        <span className="text-xs text-red-500">{FUNNEL_STAGES[i + 1].dropoffRate} drop-off · {FUNNEL_STAGES[i + 1].dropoffCount} users lost</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Trend chart */}
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Monthly Conversion Rate Trends</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyConvData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="signupConv" name="Visit→Sign-up" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="trialConv"  name="Sign-up→Trial" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="paidConv"   name="Trial→Paid"   stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Funnel stages table */}
      <Card>
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b bg-gray-50">
            <p className="text-sm font-semibold">Funnel Stage Breakdown</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="stage" label="Stage" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="users" label="Users Count" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="dropoffRate" label="Drop-off Rate" /></th>
                <th className="px-4 py-3 text-left font-semibold">Users Lost</th>
                <th className="px-4 py-3 text-left font-semibold">Conv. Rate to Next</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sortedStages.map(s => (
                <tr key={s.stage} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                      <span className="font-semibold text-gray-900">{s.stage}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold" style={{ color: s.color }}>{s.users.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-3">
                    {s.dropoffRate
                      ? <span className="text-sm font-bold text-red-600 flex items-center gap-1">
                          <TrendingDown className="h-3.5 w-3.5" />{s.dropoffRate}
                        </span>
                      : <span className="text-xs text-muted-foreground">N/A (entry point)</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {s.dropoffCount !== null ? s.dropoffCount.toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {s.convRate
                      ? <Badge className="text-xs border-0 bg-green-100 text-green-700">{s.convRate}</Badge>
                      : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Segment breakdown */}
      <Card>
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
            <p className="text-sm font-semibold">Conversion by Segment</p>
            <Select value={segmentFilter} onValueChange={v => setSegmentFilter(v as SegmentFilter)}>
              <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Segments</SelectItem>
                <SelectItem value="source">By Source</SelectItem>
                <SelectItem value="campaign">By Campaign</SelectItem>
                <SelectItem value="plan">By Plan</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-semibold">Segment</th>
                  <th className="px-4 py-3 text-left font-semibold">Type</th>
                  <th className="px-4 py-3 text-left font-semibold">Sign-ups</th>
                  <th className="px-4 py-3 text-left font-semibold">Trials</th>
                  <th className="px-4 py-3 text-left font-semibold">Paid</th>
                  <th className="px-4 py-3 text-left font-semibold">Visit→Sign-up</th>
                  <th className="px-4 py-3 text-left font-semibold">Trial→Paid</th>
                  <th className="px-4 py-3 text-left font-semibold">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredSegments.map(s => (
                  <tr key={s.segment} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-900">{s.segment}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="text-xs capitalize">{s.segmentType}</Badge></td>
                    <td className="px-4 py-3 text-sm font-medium">{s.signups}</td>
                    <td className="px-4 py-3 text-sm font-medium">{s.trials}</td>
                    <td className="px-4 py-3 text-sm font-bold text-green-600">{s.paid}</td>
                    <td className="px-4 py-3">
                      {s.signupConv > 0
                        ? <span className={`text-sm font-bold ${s.signupConv >= 15 ? "text-green-600" : s.signupConv >= 10 ? "text-amber-600" : "text-red-600"}`}>{s.signupConv}%</span>
                        : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${s.paidConv >= 50 ? "text-green-600" : s.paidConv >= 35 ? "text-amber-600" : "text-red-600"}`}>{s.paidConv}%</span>
                    </td>
                    <td className="px-4 py-3">
                      {s.trend === "up" ? <TrendingUp className="h-4 w-4 text-green-500" />
                        : s.trend === "down" ? <TrendingDown className="h-4 w-4 text-red-500" />
                        : <span className="text-xs text-gray-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" /> Optimization Recommendations
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RECOMMENDATIONS.map(r => (
              <div key={r.issue} className={`p-3 rounded-xl border ${r.priority === "high" ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-900">{r.issue}</span>
                  <Badge className={`text-xs border-0 ${r.priority === "high" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>{r.priority}</Badge>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">{r.rec}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
