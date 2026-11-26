"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  HeadphonesIcon, Star, ShieldCheck, Search, MoreHorizontal,
  UserPlus, Download, ChevronUp, ChevronDown, Mail, Trash2,
  UserCheck, RefreshCw, ToggleLeft, ToggleRight, AlertCircle, X,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Agent = {
  id: string;
  name?: string;
  email?: string;
  availability?: string;
  role?: string;
  tickets_resolved?: number;
  open_tickets?: number;
  avg_resolution_hrs?: number;
  csat_score?: number;
  sla_compliance?: number;
  quality_score?: number;
  created: string;
};

type SortKey = "tickets_resolved" | "csat_score" | "avg_resolution_hrs";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "support",    label: "Support Team",      href: "/admin/dashboard/team/support" },
  { key: "operations", label: "Operations Team",   href: "/admin/dashboard/team/operations" },
  { key: "affiliates", label: "Affiliate Program", href: "/admin/dashboard/team/affiliates" },
];

function availabilityBadge(avail?: string) {
  const a = (avail || "offline").toLowerCase();
  const map: Record<string, string> = {
    online: "bg-green-100 text-green-700",
    busy:   "bg-yellow-100 text-yellow-700",
    offline:"bg-gray-100 text-gray-500",
  };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[a] || map.offline}`}>{a.charAt(0).toUpperCase() + a.slice(1)}</span>;
}

function roleBadge(role?: string) {
  const r = (role || "agent").toLowerCase();
  const map: Record<string, string> = { manager:"bg-purple-100 text-purple-700", lead:"bg-blue-100 text-blue-700", agent:"bg-gray-100 text-gray-600" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[r] || map.agent}`}>{r.charAt(0).toUpperCase() + r.slice(1)}</span>;
}

function slaBadge(pct?: number) {
  if (pct == null) return <span className="text-gray-400 text-xs">—</span>;
  return pct >= 95
    ? <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Met ({pct}%)</span>
    : <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-600">Missed ({pct}%)</span>;
}

// Reassign Tickets Modal
function ReassignModal({ agent, agents, onClose }: { agent: Agent; agents: Agent[]; onClose: () => void }) {
  const [target, setTarget] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Reassign Tickets</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Reassign open tickets from <span className="font-medium text-gray-800">{agent.name || agent.email}</span> ({agent.open_tickets ?? 0} open) to:
        </p>
        <Select value={target} onValueChange={setTarget}>
          <SelectTrigger className="w-full text-sm"><SelectValue placeholder="Select agent…" /></SelectTrigger>
          <SelectContent>
            {agents.filter((a) => a.id !== agent.id).map((a) => (
              <SelectItem key={a.id} value={a.id}>{a.name || a.email} ({a.open_tickets ?? 0} open)</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex justify-end gap-2 mt-5">
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" className="bg-[#0a2642] text-white hover:bg-[#0a2642]/90" disabled={!target}>Reassign</Button>
        </div>
      </div>
    </div>
  );
}

// CSAT Detail Panel
function CsatPanel({ agent, onClose }: { agent: Agent; onClose: () => void }) {
  const score = agent.csat_score ?? 0;
  const bars = [
    { label: "5 ★", pct: Math.round(score >= 4.5 ? 70 : score >= 4 ? 50 : 30) },
    { label: "4 ★", pct: Math.round(score >= 4 ? 20 : 30) },
    { label: "3 ★", pct: 5 },
    { label: "2 ★", pct: 3 },
    { label: "1 ★", pct: 2 },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">CSAT Ratings — {agent.name || agent.email}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <div className="flex items-center gap-4 mb-5">
          <p className="text-4xl font-bold text-gray-900">{score.toFixed(1)}</p>
          <div>
            <div className="flex gap-0.5">{[1,2,3,4,5].map((s) => <Star key={s} className={`h-4 w-4 ${s <= Math.round(score) ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}`} />)}</div>
            <p className="text-xs text-gray-400 mt-0.5">out of 5.0</p>
          </div>
        </div>
        <div className="space-y-2">
          {bars.map((b) => (
            <div key={b.label} className="flex items-center gap-2 text-xs">
              <span className="w-8 text-gray-500">{b.label}</span>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${b.pct}%` }} />
              </div>
              <span className="w-8 text-right text-gray-500">{b.pct}%</span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3 text-xs">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-gray-400">Quality Score</p>
            <p className="text-lg font-bold text-gray-900 mt-0.5">{agent.quality_score ?? "—"}<span className="text-xs font-normal text-gray-400">/100</span></p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-gray-400">SLA Compliance</p>
            <p className="text-lg font-bold text-gray-900 mt-0.5">{agent.sla_compliance ?? "—"}<span className="text-xs font-normal text-gray-400">%</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SupportTeamClient({
  agents,
  avgCsat,
  slaCompliance,
}: {
  agents: Agent[];
  avgCsat: number;
  slaCompliance: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("tickets_resolved");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [roleFilter, setRoleFilter] = useState("all");
  const [availFilter, setAvailFilter] = useState("all");
  const [slaFilter, setSlaFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [availMap, setAvailMap] = useState<Record<string, string>>({});
  const [reassignAgent, setReassignAgent] = useState<Agent | null>(null);
  const [csatAgent, setCsatAgent] = useState<Agent | null>(null);

  const getAvail = (a: Agent) => availMap[a.id] ?? (a.availability || "offline");

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const cycleAvailability = (id: string, current: string) => {
    const cycle: Record<string, string> = { online: "busy", busy: "offline", offline: "online" };
    setAvailMap((prev) => ({ ...prev, [id]: cycle[current] || "online" }));
  };

  const filtered = useMemo(() => {
    let list = [...agents];
    if (roleFilter !== "all") list = list.filter((a) => (a.role || "agent").toLowerCase() === roleFilter);
    if (availFilter !== "all") list = list.filter((a) => getAvail(a).toLowerCase() === availFilter);
    if (slaFilter !== "all") list = list.filter((a) => slaFilter === "met" ? (a.sla_compliance ?? 0) >= 95 : (a.sla_compliance ?? 0) < 95);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((a) => (a.name || "").toLowerCase().includes(q) || (a.email || "").toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "tickets_resolved") return sortDir === "asc" ? (a.tickets_resolved||0)-(b.tickets_resolved||0) : (b.tickets_resolved||0)-(a.tickets_resolved||0);
      if (sortKey === "csat_score") return sortDir === "asc" ? (a.csat_score||0)-(b.csat_score||0) : (b.csat_score||0)-(a.csat_score||0);
      return sortDir === "asc" ? (a.avg_resolution_hrs||0)-(b.avg_resolution_hrs||0) : (b.avg_resolution_hrs||0)-(a.avg_resolution_hrs||0);
    });
    return list;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agents, roleFilter, availFilter, slaFilter, search, sortKey, sortDir, availMap]);

  const allSelected = filtered.length > 0 && filtered.every((a) => selected.has(a.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((a) => a.id)));
  const toggleOne = (id: string) => { const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s); };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />) : null;

  // Workload distribution
  const maxTickets = Math.max(...agents.map((a) => a.open_tickets ?? 0), 1);

  const onlineCount = agents.filter((a) => getAvail(a) === "online").length;
  const totalTickets = agents.reduce((s, a) => s + (a.tickets_resolved ?? 0), 0);

  return (
    <div className="space-y-6" onClick={() => setOpenMenu(null)}>
      {reassignAgent && <ReassignModal agent={reassignAgent} agents={agents} onClose={() => setReassignAgent(null)} />}
      {csatAgent && <CsatPanel agent={csatAgent} onClose={() => setCsatAgent(null)} />}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
        <p className="text-sm text-gray-500 mt-1">Manage support agents and monitor performance</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab.key === "support" ? "border-[#0a2642] text-[#0a2642]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full"><HeadphonesIcon className="h-5 w-5 text-blue-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Total Agents</p><p className="text-2xl font-bold text-gray-900">{agents.length}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><UserCheck className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Online Now</p><p className="text-2xl font-bold text-gray-900">{onlineCount}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-yellow-100 rounded-full"><Star className="h-5 w-5 text-yellow-500" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Avg CSAT</p><p className="text-2xl font-bold text-gray-900">{avgCsat.toFixed(1)}/5</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><ShieldCheck className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">SLA Compliance</p><p className="text-2xl font-bold text-gray-900">{slaCompliance}%</p></div>
        </CardContent></Card>
      </div>

      {/* Workload Distribution */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">Workload Distribution</p>
              <p className="text-xs text-gray-400 mt-0.5">Open tickets per agent — {totalTickets} resolved total</p>
            </div>
            <AlertCircle className="h-4 w-4 text-gray-300" />
          </div>
          <div className="space-y-2.5">
            {agents.slice(0, 8).map((a) => {
              const open = a.open_tickets ?? 0;
              const pct = Math.round((open / maxTickets) * 100);
              const color = open > maxTickets * 0.75 ? "bg-red-400" : open > maxTickets * 0.4 ? "bg-yellow-400" : "bg-green-500";
              return (
                <div key={a.id} className="flex items-center gap-3 text-xs">
                  <div className="h-6 w-6 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    {(a.name || a.email || "?")[0].toUpperCase()}
                  </div>
                  <span className="w-24 truncate text-gray-700 font-medium">{a.name || a.email || "—"}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-16 text-right text-gray-500">{open} open</span>
                </div>
              );
            })}
            {agents.length === 0 && <p className="text-xs text-gray-400 text-center py-4">No agents to display.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Quality Scores Panel */}
      <Card>
        <CardContent className="p-5">
          <p className="text-sm font-semibold text-gray-900 mb-4">Quality Scores</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {agents.slice(0, 4).map((a) => {
              const qs = a.quality_score ?? 0;
              const color = qs >= 90 ? "text-green-600" : qs >= 70 ? "text-yellow-600" : "text-red-500";
              return (
                <div key={a.id} className="bg-gray-50 rounded-lg p-3 text-center">
                  <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold mx-auto mb-2">
                    {(a.name || a.email || "?")[0].toUpperCase()}
                  </div>
                  <p className="text-xs text-gray-600 truncate font-medium">{a.name || "—"}</p>
                  <p className={`text-xl font-bold mt-1 ${color}`}>{qs}<span className="text-xs font-normal text-gray-400">/100</span></p>
                  <button
                    onClick={() => setCsatAgent(a)}
                    className="mt-1 text-[10px] text-blue-500 hover:underline"
                  >View CSAT</button>
                </div>
              );
            })}
            {agents.length === 0 && <p className="col-span-4 text-xs text-gray-400 text-center py-4">No agents.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Main Table Card */}
      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Search agents…" value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {selected.size > 0 && <span className="text-xs text-gray-500 self-center">{selected.size} selected</span>}
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><UserPlus className="h-3.5 w-3.5" /> Add Agent</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><RefreshCw className="h-3.5 w-3.5" /> Reassign Tickets</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Download className="h-3.5 w-3.5" /> Export</Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            {[
              { label: "Role", value: roleFilter, set: setRoleFilter, options: [["all","All Roles"],["agent","Agent"],["lead","Lead"],["manager","Manager"]] },
              { label: "Availability", value: availFilter, set: setAvailFilter, options: [["all","All"],["online","Online"],["busy","Busy"],["offline","Offline"]] },
              { label: "SLA", value: slaFilter, set: setSlaFilter, options: [["all","All"],["met","Met (≥95%)"],["missed","Missed (<95%)"]] },
            ].map(({ label, value, set, options }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium whitespace-nowrap">{label}:</span>
                <Select value={value} onValueChange={set}>
                  <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" /></th>
                  <th className="px-4 py-3 text-left font-medium">Agent</th>
                  <th className="px-4 py-3 text-left font-medium">Role</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("tickets_resolved")}>Tickets Resolved <SortIcon col="tickets_resolved" /></th>
                  <th className="px-4 py-3 text-left font-medium">Open Tickets</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("avg_resolution_hrs")}>Avg Resolution <SortIcon col="avg_resolution_hrs" /></th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("csat_score")}>CSAT <SortIcon col="csat_score" /></th>
                  <th className="px-4 py-3 text-left font-medium">Quality</th>
                  <th className="px-4 py-3 text-left font-medium">SLA</th>
                  <th className="px-4 py-3 text-left font-medium">Availability</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={11} className="px-5 py-10 text-center text-gray-400 text-sm">No agents found.</td></tr>
                ) : filtered.map((a, i) => {
                  const avail = getAvail(a);
                  return (
                    <tr key={a.id} className={`hover:bg-gray-50 transition-colors ${selected.has(a.id) ? "bg-blue-50" : ""}`}>
                      <td className="px-4 py-3"><input type="checkbox" checked={selected.has(a.id)} onChange={() => toggleOne(a.id)} className="rounded" /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold shrink-0">
                            {(a.name || a.email || "?")[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-xs">{a.name || "—"}</p>
                            <p className="text-gray-400 text-xs font-mono">ST{String(i + 1).padStart(3, "0")}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{roleBadge(a.role)}</td>
                      <td className="px-4 py-3 text-gray-700 text-xs font-medium">{a.tickets_resolved ?? 0}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${(a.open_tickets ?? 0) > 10 ? "text-red-600" : "text-gray-700"}`}>{a.open_tickets ?? 0}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{a.avg_resolution_hrs != null ? `${a.avg_resolution_hrs}h` : "—"}</td>
                      <td className="px-4 py-3">
                        {a.csat_score != null ? (
                          <button onClick={() => setCsatAgent(a)} className="flex items-center gap-1 text-xs font-medium text-gray-700 hover:text-blue-600">
                            <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />{a.csat_score.toFixed(1)}
                          </button>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {a.quality_score != null ? (
                          <span className={`text-xs font-medium ${a.quality_score >= 90 ? "text-green-600" : a.quality_score >= 70 ? "text-yellow-600" : "text-red-500"}`}>{a.quality_score}/100</span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">{slaBadge(a.sla_compliance)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={(e) => { e.stopPropagation(); cycleAvailability(a.id, avail); }}
                          className="flex items-center gap-1.5 text-xs font-medium"
                          title="Click to toggle availability"
                        >
                          {avail === "online"
                            ? <ToggleRight className="h-4 w-4 text-green-500" />
                            : avail === "busy"
                            ? <ToggleRight className="h-4 w-4 text-yellow-500" />
                            : <ToggleLeft className="h-4 w-4 text-gray-400" />}
                          {availabilityBadge(avail)}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => setOpenMenu(openMenu === a.id ? null : a.id)} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                          {openMenu === a.id && (
                            <div className="absolute right-0 top-7 z-20 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-xs">
                              <button onClick={() => { setReassignAgent(a); setOpenMenu(null); }} className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><RefreshCw className="h-3.5 w-3.5" /> Reassign Tickets</button>
                              <button onClick={() => { setCsatAgent(a); setOpenMenu(null); }} className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Star className="h-3.5 w-3.5" /> Review CSAT</button>
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><UserCheck className="h-3.5 w-3.5" /> Review Performance</button>
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Mail className="h-3.5 w-3.5" /> Send Message</button>
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><ShieldCheck className="h-3.5 w-3.5" /> Change Role</button>
                              <div className="border-t border-gray-100 my-1" />
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-red-50 text-red-600"><Trash2 className="h-3.5 w-3.5" /> Remove Agent</button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {agents.length} agents
            {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
