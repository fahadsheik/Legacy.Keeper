"use client";

import { useState, useMemo } from "react";
import { ReportsTabs } from "./reports-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  TrendingUp, TrendingDown, Download, Target, Star,
  Clock, CheckCircle2, Ticket, ArrowUpDown,
} from "lucide-react";

interface Metric {
  name: string;
  value: string;
  rawValue: number;
  unit: string;
  changeWoW: number;
  changeMoM: number;
  target: number;
  lowerBetter?: boolean;
}

const METRICS: Metric[] = [
  { name: "Tickets Resolved",    value: "45",      rawValue: 45,   unit: "",    changeWoW: 12,  changeMoM: 8,   target: 50 },
  { name: "Avg Res. Time",       value: "3.5 hrs",  rawValue: 3.5,  unit: "hrs", changeWoW: -10, changeMoM: -5,  target: 3.0, lowerBetter: true },
  { name: "CSAT Score",          value: "4.8/5",    rawValue: 4.8,  unit: "/5",  changeWoW: 0.2, changeMoM: 0.1, target: 4.5 },
  { name: "First Response Time", value: "4.2 min",  rawValue: 4.2,  unit: "min", changeWoW: -8,  changeMoM: -12, target: 5.0, lowerBetter: true },
  { name: "SLA Compliance",      value: "94%",      rawValue: 94,   unit: "%",   changeWoW: 3,   changeMoM: 5,   target: 95 },
  { name: "Escalation Rate",     value: "2.2%",     rawValue: 2.2,  unit: "%",   changeWoW: -1,  changeMoM: -0.5,target: 3.0, lowerBetter: true },
];

const weeklyData = [
  { day: "Mon", resolved: 8, csat: 4.7, resTime: 3.8 },
  { day: "Tue", resolved: 10, csat: 4.9, resTime: 3.2 },
  { day: "Wed", resolved: 9, csat: 4.8, resTime: 3.5 },
  { day: "Thu", resolved: 11, csat: 4.6, resTime: 4.0 },
  { day: "Fri", resolved: 7, csat: 4.9, resTime: 3.1 },
];

const monthlyData = [
  { week: "W1", resolved: 38, csat: 4.6, resTime: 4.1 },
  { week: "W2", resolved: 42, csat: 4.7, resTime: 3.8 },
  { week: "W3", resolved: 40, csat: 4.8, resTime: 3.6 },
  { week: "W4", resolved: 45, csat: 4.8, resTime: 3.5 },
];

const issueBreakdown = [
  { type: "Account Access", count: 12, avgTime: 2.8 },
  { type: "Payment Failed", count: 8,  avgTime: 4.5 },
  { type: "Document Upload",count: 10, avgTime: 2.2 },
  { type: "Nominee Setup",  count: 7,  avgTime: 3.1 },
  { type: "Subscription",   count: 5,  avgTime: 5.0 },
  { type: "Other",          count: 3,  avgTime: 2.5 },
];

const goals = [
  { label: "Tickets Resolved",    current: 45, target: 50, unit: "" },
  { label: "CSAT Score",          current: 4.8, target: 4.5, unit: "/5" },
  { label: "SLA Compliance",      current: 94, target: 95, unit: "%" },
  { label: "Avg Resolution Time", current: 3.5, target: 3.0, unit: "hrs", lowerBetter: true },
];

type SortKey = "name" | "rawValue" | "changeWoW" | "changeMoM";

interface Props { agentName: string; }

export function MyPerformanceClient({ agentName }: Props) {
  const [period, setPeriod] = useState("month");
  const [filterIssue, setFilterIssue] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const chartData = period === "week" ? weeklyData : monthlyData;
  const xKey = period === "week" ? "day" : "week";

  const sortedMetrics = useMemo(() => {
    return [...METRICS].sort((a, b) => {
      const av = sortKey === "name" ? a.name : sortKey === "rawValue" ? a.rawValue : sortKey === "changeWoW" ? a.changeWoW : a.changeMoM;
      const bv = sortKey === "name" ? b.name : sortKey === "rawValue" ? b.rawValue : sortKey === "changeWoW" ? b.changeWoW : b.changeMoM;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [sortKey, sortDir]);

  const handleExport = () => {
    const csv = [
      ["Metric", "Value", "Change WoW", "Change MoM", "Target"],
      ...METRICS.map(m => [m.name, m.value, `${m.changeWoW > 0 ? "+" : ""}${m.changeWoW}%`, `${m.changeMoM > 0 ? "+" : ""}${m.changeMoM}%`, `${m.target}${m.unit}`]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "my-performance.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}<ArrowUpDown className="h-3 w-3 ml-0.5" />
    </button>
  );

  const ChangeCell = ({ val, lowerBetter }: { val: number; lowerBetter?: boolean }) => {
    const positive = lowerBetter ? val < 0 : val > 0;
    return (
      <div className={`flex items-center gap-1 text-sm font-semibold ${positive ? "text-green-600" : "text-red-600"}`}>
        {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
        {val > 0 ? "+" : ""}{val}{typeof val === "number" && Math.abs(val) < 5 ? "" : "%"}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Performance</h1>
          <p className="text-sm text-gray-500 mt-0.5">{agentName} — personal metrics and goal tracking</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export Data
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90">
            <Target className="h-3.5 w-3.5" /> Set Personal Goals
          </Button>
        </div>
      </div>

      <ReportsTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Resolved",       value: "45",     icon: CheckCircle2, color: "text-green-600",  bg: "bg-green-50",  change: "+12%" },
          { label: "CSAT Score",     value: "4.8/5",  icon: Star,         color: "text-amber-600",  bg: "bg-amber-50",  change: "+0.2" },
          { label: "Avg Res. Time",  value: "3.5h",   icon: Clock,        color: "text-blue-600",   bg: "bg-blue-50",   change: "-10%" },
          { label: "First Response", value: "4.2m",   icon: Ticket,       color: "text-purple-600", bg: "bg-purple-50", change: "-8%" },
          { label: "SLA Compliance", value: "94%",    icon: Target,       color: "text-teal-600",   bg: "bg-teal-50",   change: "+3%" },
          { label: "Escalation Rate",value: "2.2%",   icon: TrendingDown, color: "text-indigo-600", bg: "bg-indigo-50", change: "-1%" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-3">
                <div className={`inline-flex p-1.5 rounded-lg ${k.bg} mb-2`}>
                  <Icon className={`h-3.5 w-3.5 ${k.color}`} />
                </div>
                <p className={`text-lg font-bold ${k.color}`}>{k.value}</p>
                <p className="text-xs text-muted-foreground">{k.label}</p>
                <p className="text-xs text-green-600 font-medium mt-0.5">{k.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap bg-white border rounded-xl p-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Period:</span>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Issue Type:</span>
          <Select value={filterIssue} onValueChange={setFilterIssue}>
            <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Issue Types</SelectItem>
              <SelectItem value="account">Account Access</SelectItem>
              <SelectItem value="payment">Payment Failed</SelectItem>
              <SelectItem value="document">Document Upload</SelectItem>
              <SelectItem value="nominee">Nominee Setup</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Tickets Resolved & CSAT</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" domain={[4, 5]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="left" dataKey="resolved" name="Resolved" fill="#bfdbfe" radius={[3, 3, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="csat" name="CSAT" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Tickets by Issue Type</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={issueBreakdown} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="type" tick={{ fontSize: 10 }} width={100} />
                <Tooltip />
                <Bar dataKey="count" name="Count" fill="#0f4c75" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Metrics table */}
      <Card>
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
            <p className="text-sm font-semibold">Performance Metrics</p>
            <Badge variant="outline" className="text-xs capitalize">{period === "week" ? "This Week" : "This Month"}</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500">
                  <th className="px-4 py-3 text-left"><SortBtn col="name" label="Metric" /></th>
                  <th className="px-4 py-3 text-left"><SortBtn col="rawValue" label="Value" /></th>
                  <th className="px-4 py-3 text-left"><SortBtn col="changeWoW" label="Change (WoW)" /></th>
                  <th className="px-4 py-3 text-left"><SortBtn col="changeMoM" label="Change (MoM)" /></th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">vs Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sortedMetrics.map(m => {
                  const onTarget = m.lowerBetter ? m.rawValue <= m.target : m.rawValue >= m.target;
                  return (
                    <tr key={m.name} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{m.name}</td>
                      <td className="px-4 py-3 font-bold text-gray-900">{m.value}</td>
                      <td className="px-4 py-3"><ChangeCell val={m.changeWoW} lowerBetter={m.lowerBetter} /></td>
                      <td className="px-4 py-3"><ChangeCell val={m.changeMoM} lowerBetter={m.lowerBetter} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Badge className={`text-xs border-0 ${onTarget ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                            {onTarget ? "✓ On Target" : "⚠ Below"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">Target: {m.target}{m.unit}</span>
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

      {/* Goal tracking */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-indigo-600" /> Personal Goal Tracking
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map(g => {
              const pct = g.lowerBetter
                ? Math.min(100, Math.max(0, (1 - (g.current - g.target) / g.target) * 100 + 50))
                : Math.min(100, (g.current / g.target) * 100);
              const onTarget = g.lowerBetter ? g.current <= g.target : g.current >= g.target;
              return (
                <div key={g.label} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-800">{g.label}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${onTarget ? "text-green-600" : "text-amber-600"}`}>
                        {g.current}{g.unit}
                      </span>
                      <span className="text-xs text-muted-foreground">/ {g.target}{g.unit}</span>
                    </div>
                  </div>
                  <Progress value={Math.min(100, Math.max(0, pct))} className="h-2" />
                  <p className={`text-xs font-medium ${onTarget ? "text-green-600" : "text-amber-600"}`}>
                    {onTarget ? "✓ Goal achieved" : "⚠ Needs improvement"}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
