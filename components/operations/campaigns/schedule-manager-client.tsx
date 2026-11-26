"use client";

import { useState, useMemo } from "react";
import { CampaignsTabs } from "./campaigns-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CalendarClock, AlertTriangle, CheckCircle2, Clock,
  Download, Plus, Edit2, Search, ArrowUpDown,
  ChevronUp, ChevronDown, Calendar, Bell,
} from "lucide-react";

type ScheduleStatus = "Scheduled" | "In Progress" | "Completed" | "Paused" | "Cancelled";
type CampaignChannel = "Email" | "Social Media" | "Paid Ads" | "SMS" | "Push";

interface ScheduledCampaign {
  id: string; name: string; channel: CampaignChannel;
  launchDate: string; endDate: string; status: ScheduleStatus;
  audience: string; estimatedReach: number;
  recurrence: "One-time" | "Weekly" | "Monthly";
  assignedTo: string; notes?: string; hasConflict: boolean;
}

const SCHEDULED: ScheduledCampaign[] = [
  { id: "C001", name: "Family Security Plan",     channel: "Email",        launchDate: "2025-04-30", endDate: "2025-05-30", status: "Scheduled",   audience: "Trial users expiring",    estimatedReach: 4200,  recurrence: "One-time", assignedTo: "Riya Kapoor",  hasConflict: false },
  { id: "C002", name: "Emergency Planning",       channel: "Social Media", launchDate: "2025-05-05", endDate: "2025-05-31", status: "Scheduled",   audience: "25–45 age group",         estimatedReach: 8500,  recurrence: "One-time", assignedTo: "Karan Mehta",  hasConflict: false },
  { id: "C003", name: "May Referral Drive",       channel: "Email",        launchDate: "2025-05-01", endDate: "2025-05-15", status: "Scheduled",   audience: "Paid users",              estimatedReach: 1200,  recurrence: "Monthly",  assignedTo: "Riya Kapoor",  hasConflict: true,  notes: "Overlaps with Family Security Plan on May 1" },
  { id: "C004", name: "Feature Spotlight — Will", channel: "Push",         launchDate: "2025-05-10", endDate: "2025-05-10", status: "Scheduled",   audience: "All active users",        estimatedReach: 6800,  recurrence: "One-time", assignedTo: "Amit Tiwari",  hasConflict: false },
  { id: "C005", name: "Trial Expiry Nudge",       channel: "Email",        launchDate: "2025-04-29", endDate: "2025-04-29", status: "In Progress", audience: "Expiring trial users",    estimatedReach: 320,   recurrence: "Weekly",   assignedTo: "Riya Kapoor",  hasConflict: false },
  { id: "C006", name: "Legacy Keeper Launch",     channel: "Paid Ads",     launchDate: "2025-03-15", endDate: "2025-05-15", status: "In Progress", audience: "Broad audience",          estimatedReach: 15000, recurrence: "One-time", assignedTo: "Karan Mehta",  hasConflict: false },
  { id: "C007", name: "Referral Bonus Drive",     channel: "SMS",          launchDate: "2025-03-01", endDate: "2025-04-15", status: "Completed",   audience: "Existing paid users",     estimatedReach: 2100,  recurrence: "One-time", assignedTo: "Amit Tiwari",  hasConflict: false },
  { id: "C008", name: "Feature Highlight Series", channel: "Push",         launchDate: "2025-02-01", endDate: "2025-03-31", status: "Completed",   audience: "All active users",        estimatedReach: 6800,  recurrence: "Monthly",  assignedTo: "Riya Kapoor",  hasConflict: false },
];

// Calendar view — group by week
const WEEKS = [
  { label: "Apr 28 – May 4",  campaigns: ["C001","C003","C005"] },
  { label: "May 5 – May 11",  campaigns: ["C002","C004","C006"] },
  { label: "May 12 – May 18", campaigns: ["C006"] },
  { label: "May 19 – May 25", campaigns: [] },
];

type SortKey = "launchDate" | "channel" | "name";

const channelConfig: Record<CampaignChannel, string> = {
  "Email":        "bg-blue-100 text-blue-700",
  "Social Media": "bg-purple-100 text-purple-700",
  "Paid Ads":     "bg-orange-100 text-orange-700",
  "SMS":          "bg-green-100 text-green-700",
  "Push":         "bg-teal-100 text-teal-700",
};

const channelColor: Record<CampaignChannel, string> = {
  "Email":        "#3b82f6",
  "Social Media": "#8b5cf6",
  "Paid Ads":     "#f97316",
  "SMS":          "#22c55e",
  "Push":         "#14b8a6",
};

const statusConfig: Record<ScheduleStatus, { badge: string; icon: React.ElementType }> = {
  "Scheduled":   { badge: "bg-blue-100 text-blue-700",   icon: CalendarClock },
  "In Progress": { badge: "bg-amber-100 text-amber-700", icon: Clock },
  "Completed":   { badge: "bg-green-100 text-green-700", icon: CheckCircle2 },
  "Paused":      { badge: "bg-gray-100 text-gray-600",   icon: Clock },
  "Cancelled":   { badge: "bg-red-100 text-red-700",     icon: AlertTriangle },
};

function daysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

export function ScheduleManagerClient() {
  const [sortKey, setSortKey] = useState<SortKey>("launchDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterChannel, setFilterChannel] = useState("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"list" | "calendar">("list");

  const filtered = useMemo(() => {
    let list = [...SCHEDULED];
    if (filterStatus !== "all") list = list.filter(c => c.status === filterStatus);
    if (filterChannel !== "all") list = list.filter(c => c.channel === filterChannel);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.audience.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : sortKey === "channel" ? a.channel : a.launchDate;
      const bv = sortKey === "name" ? b.name : sortKey === "channel" ? b.channel : b.launchDate;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterStatus, filterChannel, search, sortKey, sortDir]);

  const scheduled   = SCHEDULED.filter(c => c.status === "Scheduled").length;
  const conflicts   = SCHEDULED.filter(c => c.hasConflict).length;
  const nextLaunch  = [...SCHEDULED].filter(c => c.status === "Scheduled").sort((a, b) => a.launchDate.localeCompare(b.launchDate))[0];
  const inProgress  = SCHEDULED.filter(c => c.status === "In Progress").length;

  const handleExport = () => {
    const csv = [
      ["Campaign ID","Name","Channel","Launch Date","End Date","Status","Audience","Est. Reach","Recurrence","Assigned To"],
      ...SCHEDULED.map(c => [c.id, c.name, c.channel, c.launchDate, c.endDate, c.status, c.audience, c.estimatedReach, c.recurrence, c.assignedTo]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "campaign-schedule.csv"; a.click();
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
        <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
        <p className="text-sm text-gray-500 mt-0.5">Schedule and manage campaign timelines</p>
      </div>

      <CampaignsTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Scheduled",    value: scheduled,  icon: CalendarClock, color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Conflicts",    value: conflicts,  icon: AlertTriangle, color: conflicts > 0 ? "text-red-600" : "text-green-600", bg: conflicts > 0 ? "bg-red-50" : "bg-green-50" },
          { label: "Next Launch",  value: nextLaunch ? new Date(nextLaunch.launchDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—", icon: Bell, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "In Progress",  value: inProgress, icon: Clock,         color: "text-purple-600", bg: "bg-purple-50" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${k.bg}`}><Icon className={`h-5 w-5 ${k.color}`} /></div>
                <div>
                  <p className={`text-xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-xs text-muted-foreground">{k.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90">
          <Plus className="h-3.5 w-3.5" /> Add to Calendar
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Edit2 className="h-3.5 w-3.5" /> Edit Schedule
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Calendar
        </Button>
        <div className="ml-auto flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <Button size="sm" variant={view === "list" ? "default" : "ghost"}
            className={`h-7 text-xs ${view === "list" ? "bg-white shadow-sm" : ""}`}
            onClick={() => setView("list")}>List</Button>
          <Button size="sm" variant={view === "calendar" ? "default" : "ghost"}
            className={`h-7 text-xs ${view === "calendar" ? "bg-white shadow-sm" : ""}`}
            onClick={() => setView("calendar")}>Calendar</Button>
        </div>
      </div>

      {/* Conflict alert */}
      {conflicts > 0 && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-3">
          <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">{conflicts} scheduling conflict{conflicts !== 1 ? "s" : ""} detected</p>
            <p className="text-xs text-red-600 mt-0.5">
              {SCHEDULED.filter(c => c.hasConflict).map(c => c.notes).join(" · ")}
            </p>
          </div>
        </div>
      )}

      {view === "calendar" ? (
        /* Calendar view */
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#0a2642]" /> Campaign Calendar — May 2025
            </p>
            <div className="space-y-3">
              {WEEKS.map(week => {
                const weekCampaigns = SCHEDULED.filter(c => week.campaigns.includes(c.id));
                return (
                  <div key={week.label} className="flex gap-4">
                    <div className="w-32 shrink-0 text-xs font-medium text-muted-foreground pt-2">{week.label}</div>
                    <div className="flex-1 min-h-12 border-l-2 border-gray-100 pl-4 space-y-1.5">
                      {weekCampaigns.length === 0 ? (
                        <p className="text-xs text-muted-foreground pt-2">No campaigns</p>
                      ) : weekCampaigns.map(c => (
                        <div key={c.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-white text-xs font-medium"
                          style={{ backgroundColor: channelColor[c.channel] }}>
                          <span className="font-mono">{c.id}</span>
                          <span>{c.name}</span>
                          {c.hasConflict && <AlertTriangle className="h-3 w-3 ml-auto shrink-0" />}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : (
        /* List view */
        <>
          {/* Filters */}
          <div className="bg-white border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by campaign name, ID, or audience…" className="pl-8 h-8 text-sm"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sort:</span>
                <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
                  <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="launchDate">Launch Date (Soonest)</SelectItem>
                    <SelectItem value="channel">Channel (A–Z)</SelectItem>
                    <SelectItem value="name">Name (A–Z)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {SCHEDULED.length}</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: "Status", value: filterStatus, set: setFilterStatus,
                  options: [["all","All Status"],["Scheduled","Scheduled"],["In Progress","In Progress"],["Completed","Completed"],["Paused","Paused"]] },
                { label: "Channel", value: filterChannel, set: setFilterChannel,
                  options: [["all","All Channels"],["Email","Email"],["Social Media","Social Media"],["Paid Ads","Paid Ads"],["SMS","SMS"],["Push","Push"]] },
              ].map(f => (
                <div key={f.label} className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">{f.label}:</span>
                  <Select value={f.value} onValueChange={f.set}>
                    <SelectTrigger className={`h-8 text-xs w-40 ${f.value !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
                    <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                    <th className="px-4 py-3 text-left font-semibold">Campaign ID</th>
                    <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Name" /></th>
                    <th className="px-4 py-3 text-left font-semibold"><SortBtn col="launchDate" label="Launch Date" /></th>
                    <th className="px-4 py-3 text-left font-semibold">End Date</th>
                    <th className="px-4 py-3 text-left font-semibold"><SortBtn col="channel" label="Channel" /></th>
                    <th className="px-4 py-3 text-left font-semibold">Audience</th>
                    <th className="px-4 py-3 text-left font-semibold">Est. Reach</th>
                    <th className="px-4 py-3 text-left font-semibold">Recurrence</th>
                    <th className="px-4 py-3 text-left font-semibold">Assigned To</th>
                    <th className="px-4 py-3 text-left font-semibold">Status</th>
                    <th className="px-4 py-3 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={11} className="px-4 py-12 text-center text-gray-400">No scheduled campaigns match your filters.</td></tr>
                  ) : filtered.map(c => {
                    const sCfg = statusConfig[c.status];
                    const SIcon = sCfg.icon;
                    const days = daysUntil(c.launchDate);
                    return (
                      <tr key={c.id} className={`hover:bg-gray-50 transition-colors ${c.hasConflict ? "bg-red-50/30" : ""}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {c.hasConflict && <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0" />}
                            <span className="font-mono text-xs font-semibold text-[#0a2642]">{c.id}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                          {c.notes && <p className="text-xs text-red-500 mt-0.5">{c.notes}</p>}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(c.launchDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                          {c.status === "Scheduled" && days >= 0 && (
                            <p className={`text-xs font-medium ${days <= 3 ? "text-red-600" : days <= 7 ? "text-amber-600" : "text-muted-foreground"}`}>
                              {days === 0 ? "Today" : `in ${days}d`}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {new Date(c.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={`text-xs border-0 ${channelConfig[c.channel]}`}>{c.channel}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{c.audience}</td>
                        <td className="px-4 py-3 text-sm font-medium">{c.estimatedReach.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs">{c.recurrence}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{c.assignedTo}</td>
                        <td className="px-4 py-3">
                          <Badge className={`text-xs border-0 flex items-center gap-1 w-fit ${sCfg.badge}`}>
                            <SIcon className="h-3 w-3" />{c.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <Button size="sm" className="h-7 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1">
                              <Edit2 className="h-3 w-3" /> Edit
                            </Button>
                            {c.hasConflict && (
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50">
                                Fix
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
              {filtered.length} scheduled campaign{filtered.length !== 1 ? "s" : ""}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
