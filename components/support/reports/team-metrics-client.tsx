"use client";

import { useState, useMemo } from "react";
import { ReportsTabs } from "./reports-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, RadarChart, Radar,
  PolarGrid, PolarAngleAxis,
} from "recharts";
import {
  TrendingUp, TrendingDown, Download, Users, Star,
  Clock, CheckCircle2, Target, ArrowUpDown, Trophy, Send,
} from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  ticketsResolved: number;
  avgResTime: number;
  csat: number;
  firstResponse: number;
  slaCompliance: number;
  escalationRate: number;
  streak: number;
  trend: "up" | "down" | "stable";
}

const TEAM: TeamMember[] = [
  { id: "m1", name: "Priya Sharma",   role: "Senior Agent", ticketsResolved: 50, avgResTime: 3.2, csat: 4.9, firstResponse: 3.8, slaCompliance: 97, escalationRate: 1.5, streak: 12, trend: "up" },
  { id: "m2", name: "Rahul Verma",    role: "Agent",        ticketsResolved: 40, avgResTime: 3.8, csat: 4.7, firstResponse: 4.5, slaCompliance: 93, escalationRate: 2.8, streak: 7,  trend: "up" },
  { id: "m3", name: "Riya Kapoor",    role: "Senior Agent", ticketsResolved: 48, avgResTime: 2.9, csat: 4.8, firstResponse: 3.2, slaCompliance: 96, escalationRate: 1.8, streak: 9,  trend: "up" },
  { id: "m4", name: "Karan Mehta",    role: "Agent",        ticketsResolved: 35, avgResTime: 4.2, csat: 4.5, firstResponse: 5.1, slaCompliance: 89, escalationRate: 3.5, streak: 4,  trend: "down" },
  { id: "m5", name: "Amit Tiwari",    role: "Team Lead",    ticketsResolved: 28, avgResTime: 5.0, csat: 4.6, firstResponse: 4.8, slaCompliance: 91, escalationRate: 2.2, streak: 6,  trend: "stable" },
];

const weeklyTrend = [
  { day: "Mon", priya: 10, rahul: 8, riya: 9, karan: 7, amit: 5 },
  { day: "Tue", priya: 12, rahul: 9, riya: 11, karan: 8, amit: 6 },
  { day: "Wed", priya: 11, rahul: 8, riya: 10, karan: 7, amit: 5 },
  { day: "Thu", priya: 13, rahul: 10, riya: 12, karan: 8, amit: 7 },
  { day: "Fri", priya: 4,  rahul: 5,  riya: 6,  karan: 5, amit: 5 },
];

const radarData = [
  { metric: "Tickets",    priya: 95, riya: 90, rahul: 75 },
  { metric: "CSAT",       priya: 98, riya: 96, rahul: 94 },
  { metric: "Speed",      priya: 88, riya: 92, rahul: 80 },
  { metric: "SLA",        priya: 97, riya: 96, rahul: 93 },
  { metric: "Escalation", priya: 92, riya: 90, rahul: 82 },
];

type SortKey = "name" | "ticketsResolved" | "avgResTime" | "csat";

export function TeamMetricsClient() {
  const [period, setPeriod] = useState("month");
  const [filterMember, setFilterMember] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("ticketsResolved");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    let list = filterMember === "all" ? [...TEAM] : TEAM.filter(m => m.id === filterMember);
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : a[sortKey];
      const bv = sortKey === "name" ? b.name : b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterMember, sortKey, sortDir]);

  const teamAvg = {
    resolved: Math.round(TEAM.reduce((s, m) => s + m.ticketsResolved, 0) / TEAM.length),
    resTime: (TEAM.reduce((s, m) => s + m.avgResTime, 0) / TEAM.length).toFixed(1),
    csat: (TEAM.reduce((s, m) => s + m.csat, 0) / TEAM.length).toFixed(1),
    sla: Math.round(TEAM.reduce((s, m) => s + m.slaCompliance, 0) / TEAM.length),
  };

  const handleExport = () => {
    const csv = [
      ["Name", "Role", "Tickets Resolved", "Avg Res. Time (hrs)", "CSAT", "First Response (min)", "SLA %", "Escalation %"],
      ...TEAM.map(m => [m.name, m.role, m.ticketsResolved, m.avgResTime, m.csat, m.firstResponse, m.slaCompliance, m.escalationRate]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "team-metrics.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}<ArrowUpDown className="h-3 w-3 ml-0.5" />
    </button>
  );

  const trendIcon = (t: string) =>
    t === "up" ? <TrendingUp className="h-3.5 w-3.5 text-green-500" /> :
    t === "down" ? <TrendingDown className="h-3.5 w-3.5 text-red-500" /> :
    <span className="text-xs text-gray-400">—</span>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Metrics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Support team performance comparison and analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export Data
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <Users className="h-3.5 w-3.5" /> View Comparison
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90">
            <Send className="h-3.5 w-3.5" /> Send Feedback
          </Button>
        </div>
      </div>

      <ReportsTabs />

      {/* Team KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Team Avg Resolved",  value: teamAvg.resolved,       icon: CheckCircle2, color: "text-green-600",  bg: "bg-green-50" },
          { label: "Team Avg CSAT",      value: `${teamAvg.csat}/5`,    icon: Star,         color: "text-amber-600",  bg: "bg-amber-50" },
          { label: "Team Avg Res. Time", value: `${teamAvg.resTime}h`,  icon: Clock,        color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Team Avg SLA",       value: `${teamAvg.sla}%`,      icon: Target,       color: "text-purple-600", bg: "bg-purple-50" },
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
          <span className="text-xs text-muted-foreground">Team Member:</span>
          <Select value={filterMember} onValueChange={setFilterMember}>
            <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Members</SelectItem>
              {TEAM.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground ml-auto">{filtered.length} member{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Daily Tickets Resolved by Agent</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="priya" name="Priya" fill="#6366f1" radius={[2, 2, 0, 0]} />
                <Bar dataKey="riya"  name="Riya"  fill="#22c55e" radius={[2, 2, 0, 0]} />
                <Bar dataKey="rahul" name="Rahul" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                <Bar dataKey="karan" name="Karan" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="amit"  name="Amit"  fill="#94a3b8" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Top 3 Agents — Radar Comparison</p>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                <Radar name="Priya" dataKey="priya" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="Riya"  dataKey="riya"  stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="Rahul" dataKey="rahul" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} strokeWidth={2} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Tooltip formatter={(v: number) => `${v}%`} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Team table */}
      <Card>
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
            <p className="text-sm font-semibold">Team Member Performance</p>
            <Badge variant="outline" className="text-xs capitalize">{period === "week" ? "This Week" : "This Month"}</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500">
                  <th className="px-4 py-3 text-left"><SortBtn col="name" label="Team Member" /></th>
                  <th className="px-4 py-3 text-left"><SortBtn col="ticketsResolved" label="Tickets Resolved" /></th>
                  <th className="px-4 py-3 text-left"><SortBtn col="avgResTime" label="Avg Res. Time" /></th>
                  <th className="px-4 py-3 text-left"><SortBtn col="csat" label="CSAT Score" /></th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">SLA %</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">Streak</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {idx === 0 && filterMember === "all" && <Trophy className="h-4 w-4 text-amber-500 shrink-0" />}
                        <div className="w-8 h-8 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                          {m.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{m.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-gray-900">{m.ticketsResolved}</span>
                        <Progress value={(m.ticketsResolved / 55) * 100} className="h-1.5 w-20" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${m.avgResTime <= 3.5 ? "text-green-600" : m.avgResTime <= 4.5 ? "text-amber-600" : "text-red-600"}`}>
                        {m.avgResTime} hrs
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                        <span className="text-sm font-bold text-amber-600">{m.csat}</span>
                        <span className="text-xs text-muted-foreground">/5</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-xs border-0 ${m.slaCompliance >= 95 ? "bg-green-100 text-green-700" : m.slaCompliance >= 90 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
                        {m.slaCompliance}%
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold text-indigo-600">{m.streak} days 🔥</span>
                    </td>
                    <td className="px-4 py-3">{trendIcon(m.trend)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
            {filtered.length} team member{filtered.length !== 1 ? "s" : ""}
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" /> This Month's Leaderboard
          </p>
          <div className="space-y-2">
            {[...TEAM].sort((a, b) => b.ticketsResolved - a.ticketsResolved).map((m, idx) => (
              <div key={m.id} className={`flex items-center gap-3 p-2.5 rounded-xl border ${idx === 0 ? "bg-amber-50 border-amber-200" : idx === 1 ? "bg-gray-50 border-gray-200" : "bg-white"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${idx === 0 ? "bg-amber-400 text-white" : idx === 1 ? "bg-gray-400 text-white" : idx === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-600"}`}>
                  {idx + 1}
                </span>
                <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                  {m.name[0]}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{m.ticketsResolved} tickets</p>
                  <div className="flex items-center gap-1 justify-end">
                    <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                    <span className="text-xs text-amber-600 font-medium">{m.csat}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
