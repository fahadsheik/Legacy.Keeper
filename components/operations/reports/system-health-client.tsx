"use client";

import { useState, useMemo } from "react";
import { OpsReportsTabs } from "./ops-reports-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import {
  HardDrive, Activity, AlertTriangle, CheckCircle2, XCircle,
  Download, Search, ArrowUpDown, ChevronUp, ChevronDown,
  Shield, Zap, Database, Server, RefreshCw,
} from "lucide-react";
import { Input } from "@/components/ui/input";

type AlertType   = "Storage" | "Security" | "Performance" | "Database";
type AlertStatus = "Active" | "Resolved";
type MetricStatus = "Normal" | "Warning" | "Critical";

interface SystemMetric {
  id: string; metric: string; value: string; rawValue: number;
  unit: string; status: MetricStatus; lastUpdated: string;
  trend: "up" | "down" | "stable"; category: string;
}

interface SystemAlert {
  id: string; type: AlertType; message: string;
  status: AlertStatus; severity: "critical" | "warning" | "info";
  timestamp: string; resolvedAt?: string;
}

const METRICS: SystemMetric[] = [
  { id: "m1", metric: "Storage Used",       value: "68%",    rawValue: 68,    unit: "%",   status: "Warning",  lastUpdated: "Apr 28, 2025", trend: "up",     category: "Storage" },
  { id: "m2", metric: "Uptime",             value: "99.98%", rawValue: 99.98, unit: "%",   status: "Normal",   lastUpdated: "Apr 28, 2025", trend: "stable", category: "Performance" },
  { id: "m3", metric: "Security Alert",     value: "1",      rawValue: 1,     unit: "",    status: "Warning",  lastUpdated: "Apr 28, 2025", trend: "up",     category: "Security" },
  { id: "m4", metric: "API Response Time",  value: "142ms",  rawValue: 142,   unit: "ms",  status: "Normal",   lastUpdated: "Apr 28, 2025", trend: "down",   category: "Performance" },
  { id: "m5", metric: "DB Query Time",      value: "38ms",   rawValue: 38,    unit: "ms",  status: "Normal",   lastUpdated: "Apr 28, 2025", trend: "stable", category: "Database" },
  { id: "m6", metric: "Error Rate",         value: "0.12%",  rawValue: 0.12,  unit: "%",   status: "Normal",   lastUpdated: "Apr 28, 2025", trend: "down",   category: "Performance" },
  { id: "m7", metric: "Active Sessions",    value: "284",    rawValue: 284,   unit: "",    status: "Normal",   lastUpdated: "Apr 28, 2025", trend: "up",     category: "Performance" },
  { id: "m8", metric: "Backup Status",      value: "OK",     rawValue: 1,     unit: "",    status: "Normal",   lastUpdated: "Apr 28, 2025", trend: "stable", category: "Storage" },
  { id: "m9", metric: "CPU Usage",          value: "34%",    rawValue: 34,    unit: "%",   status: "Normal",   lastUpdated: "Apr 28, 2025", trend: "stable", category: "Performance" },
  { id: "m10",metric: "Memory Usage",       value: "71%",    rawValue: 71,    unit: "%",   status: "Warning",  lastUpdated: "Apr 28, 2025", trend: "up",     category: "Performance" },
];

const ALERTS: SystemAlert[] = [
  { id: "a1", type: "Storage",     message: "Storage usage exceeded 65% threshold. Consider cleanup or expansion.", status: "Active",   severity: "warning",  timestamp: "2025-04-28T10:30:00Z" },
  { id: "a2", type: "Security",    message: "Unusual login attempt detected from IP 192.168.1.105. Account locked.", status: "Active",   severity: "critical", timestamp: "2025-04-28T09:15:00Z" },
  { id: "a3", type: "Performance", message: "API response time spike detected (>500ms) for 3 minutes.",              status: "Resolved", severity: "warning",  timestamp: "2025-04-27T14:00:00Z", resolvedAt: "2025-04-27T14:18:00Z" },
  { id: "a4", type: "Database",    message: "Slow query detected: nominee lookup taking >200ms.",                    status: "Resolved", severity: "info",     timestamp: "2025-04-26T11:00:00Z", resolvedAt: "2025-04-26T12:30:00Z" },
  { id: "a5", type: "Storage",     message: "Backup completed successfully. 1,245 user records backed up.",          status: "Resolved", severity: "info",     timestamp: "2025-04-28T02:00:00Z", resolvedAt: "2025-04-28T02:45:00Z" },
];

const uptimeTrend = [
  { day: "Apr 22", uptime: 99.99, responseTime: 138 },
  { day: "Apr 23", uptime: 100,   responseTime: 142 },
  { day: "Apr 24", uptime: 99.95, responseTime: 155 },
  { day: "Apr 25", uptime: 100,   responseTime: 140 },
  { day: "Apr 26", uptime: 99.98, responseTime: 148 },
  { day: "Apr 27", uptime: 99.97, responseTime: 162 },
  { day: "Apr 28", uptime: 99.98, responseTime: 142 },
];

const storageTrend = [
  { day: "Apr 22", used: 61 }, { day: "Apr 23", used: 62 },
  { day: "Apr 24", used: 63 }, { day: "Apr 25", used: 65 },
  { day: "Apr 26", used: 66 }, { day: "Apr 27", used: 67 },
  { day: "Apr 28", used: 68 },
];

type SortKey = "metric" | "rawValue" | "status" | "lastUpdated";

const statusConfig: Record<MetricStatus, { badge: string; bar: string }> = {
  Normal:   { badge: "bg-green-100 text-green-700",  bar: "bg-green-500" },
  Warning:  { badge: "bg-amber-100 text-amber-700",  bar: "bg-amber-500" },
  Critical: { badge: "bg-red-100 text-red-700",      bar: "bg-red-500" },
};

const alertSeverityConfig = {
  critical: { badge: "bg-red-100 text-red-700",    icon: XCircle,       bar: "bg-red-500" },
  warning:  { badge: "bg-amber-100 text-amber-700", icon: AlertTriangle, bar: "bg-amber-400" },
  info:     { badge: "bg-blue-100 text-blue-700",   icon: CheckCircle2,  bar: "bg-blue-400" },
};

const alertTypeIcon: Record<AlertType, React.ElementType> = {
  Storage:     HardDrive,
  Security:    Shield,
  Performance: Zap,
  Database:    Database,
};

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

export function SystemHealthClient() {
  const [sortKey, setSortKey] = useState<SortKey>("status");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filterAlertType, setFilterAlertType] = useState("all");
  const [filterAlertStatus, setFilterAlertStatus] = useState("all");
  const [search, setSearch] = useState("");

  const sortedMetrics = useMemo(() => {
    return [...METRICS].sort((a, b) => {
      const statusOrder = { Critical: 3, Warning: 2, Normal: 1 };
      const av = sortKey === "metric" ? a.metric : sortKey === "status" ? statusOrder[a.status] : sortKey === "rawValue" ? a.rawValue : a.lastUpdated;
      const bv = sortKey === "metric" ? b.metric : sortKey === "status" ? statusOrder[b.status] : sortKey === "rawValue" ? b.rawValue : b.lastUpdated;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [sortKey, sortDir]);

  const filteredAlerts = useMemo(() => {
    let list = [...ALERTS];
    if (filterAlertType !== "all") list = list.filter(a => a.type === filterAlertType);
    if (filterAlertStatus !== "all") list = list.filter(a => a.status === filterAlertStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(a => a.message.toLowerCase().includes(q) || a.type.toLowerCase().includes(q));
    }
    return list;
  }, [filterAlertType, filterAlertStatus, search]);

  const activeAlerts = ALERTS.filter(a => a.status === "Active").length;
  const storageUsed = 68;
  const uptime = 99.98;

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
        <h1 className="text-2xl font-bold text-gray-900">Storage & System Health</h1>
        <p className="text-sm text-gray-500 mt-0.5">Monitor storage usage, uptime, and system alerts</p>
      </div>

      <OpsReportsTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Storage Used", value: `${storageUsed}%`, icon: HardDrive, color: "text-amber-600", bg: "bg-amber-50", sub: "Warning threshold: 65%" },
          { label: "Uptime",       value: `${uptime}%`,      icon: Activity,  color: "text-green-600", bg: "bg-green-50", sub: "Last 30 days" },
          { label: "Active Alerts",value: activeAlerts,      icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50", sub: `${ALERTS.filter(a => a.severity === "critical" && a.status === "Active").length} critical` },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${k.bg}`}><Icon className={`h-5 w-5 ${k.color}`} /></div>
                <div>
                  <p className={`text-3xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-sm text-muted-foreground">{k.label}</p>
                  <p className="text-xs text-muted-foreground">{k.sub}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90">
          <HardDrive className="h-3.5 w-3.5" /> View Storage Details
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Zap className="h-3.5 w-3.5" /> Optimize Storage
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Server className="h-3.5 w-3.5" /> View System Logs
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs ml-auto">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Uptime & Response Time (7 days)</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={uptimeTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="left" domain={[99.9, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line yAxisId="left"  type="monotone" dataKey="uptime"       name="Uptime %"      stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="responseTime" name="Response (ms)" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Storage Usage Trend (7 days)</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={storageTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="storageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis domain={[55, 75]} tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Area type="monotone" dataKey="used" name="Storage Used" stroke="#f59e0b" fill="url(#storageGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-2">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Current: <strong className="text-amber-600">68%</strong></span>
                <span className="text-muted-foreground">Warning at 65% · Critical at 85%</span>
              </div>
              <Progress value={68} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Metrics table */}
      <Card>
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
            <p className="text-sm font-semibold">System Metrics</p>
            <Badge variant="outline" className="text-xs">Live — updated every 30s</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="metric" label="Metric" /></th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="rawValue" label="Value" /></th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="status" label="Status" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Category</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="lastUpdated" label="Last Updated" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sortedMetrics.map(m => {
                  const sCfg = statusConfig[m.status];
                  return (
                    <tr key={m.id} className={`hover:bg-gray-50 transition-colors ${m.status !== "Normal" ? "bg-amber-50/30" : ""}`}>
                      <td className="px-4 py-3 font-medium text-gray-900">{m.metric}</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${m.status === "Warning" ? "text-amber-600" : m.status === "Critical" ? "text-red-600" : "text-gray-900"}`}>
                          {m.value}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`text-xs border-0 ${sCfg.badge}`}>{m.status}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs">{m.category}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{m.lastUpdated}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Alerts section */}
      <Card>
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm font-semibold">System Alerts</p>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <Input placeholder="Search alerts…" className="pl-7 h-7 text-xs w-44"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              {[
                { label: "Type", value: filterAlertType, set: setFilterAlertType,
                  options: [["all","All Types"],["Storage","Storage"],["Security","Security"],["Performance","Performance"],["Database","Database"]] },
                { label: "Status", value: filterAlertStatus, set: setFilterAlertStatus,
                  options: [["all","All"],["Active","Active"],["Resolved","Resolved"]] },
              ].map(f => (
                <Select key={f.label} value={f.value} onValueChange={f.set}>
                  <SelectTrigger className={`h-7 text-xs w-32 ${f.value !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              ))}
            </div>
          </div>

          <div className="divide-y">
            {filteredAlerts.length === 0 ? (
              <p className="px-4 py-8 text-center text-gray-400 text-sm">No alerts match your filters.</p>
            ) : filteredAlerts.map(alert => {
              const aCfg = alertSeverityConfig[alert.severity];
              const AIcon = aCfg.icon;
              const TypeIcon = alertTypeIcon[alert.type];
              return (
                <div key={alert.id} className={`flex items-start gap-4 px-4 py-3 ${alert.status === "Active" && alert.severity === "critical" ? "bg-red-50/40" : alert.status === "Active" ? "bg-amber-50/30" : ""}`}>
                  <div className={`h-1.5 w-1.5 rounded-full mt-2 shrink-0 ${aCfg.bar}`} />
                  <div className={`p-1.5 rounded-lg ${alert.status === "Active" ? "bg-white" : "bg-gray-50"} border shrink-0`}>
                    <TypeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <Badge className={`text-xs border-0 ${aCfg.badge}`}>
                        <AIcon className="h-3 w-3 mr-1" />{alert.severity}
                      </Badge>
                      <Badge variant="outline" className="text-xs">{alert.type}</Badge>
                      <Badge className={`text-xs border-0 ${alert.status === "Active" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                        {alert.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {timeAgo(alert.timestamp)}
                      {alert.resolvedAt && ` · Resolved ${timeAgo(alert.resolvedAt)}`}
                    </p>
                  </div>
                  {alert.status === "Active" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs shrink-0">Resolve</Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
