"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Briefcase, Megaphone, Gauge, Search, MoreHorizontal,
  UserPlus, CheckCircle, BarChart2, ChevronUp, ChevronDown,
  Mail, ShieldCheck, Trash2, ClipboardList, X, XCircle,
  AlertTriangle, Package, TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Member = {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  campaigns_managed?: number;
  efficiency?: number;
  task_completion_rate?: number;
  task_status?: string;
  campaign_type?: string;
  created: string;
};

type Campaign = {
  id: string;
  name: string;
  type: string;
  manager: string;
  status: "pending" | "approved" | "rejected";
  budget: number;
};

type PendingApproval = {
  id: string;
  title: string;
  requestedBy: string;
  type: string;
  priority: "high" | "medium" | "low";
};

type SortKey = "campaigns_managed" | "efficiency" | "task_completion_rate";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "support",    label: "Support Team",      href: "/admin/dashboard/team/support" },
  { key: "operations", label: "Operations Team",   href: "/admin/dashboard/team/operations" },
  { key: "affiliates", label: "Affiliate Program", href: "/admin/dashboard/team/affiliates" },
];

// Mock data for panels
const MOCK_CAMPAIGNS: Campaign[] = [
  { id: "c1", name: "Q1 Email Blast", type: "Email", manager: "Alex R.", status: "pending", budget: 5000 },
  { id: "c2", name: "Social Spring Push", type: "Social Media", manager: "Priya M.", status: "pending", budget: 8000 },
  { id: "c3", name: "Paid Retargeting", type: "Paid Ads", manager: "Sam K.", status: "approved", budget: 12000 },
];

const MOCK_APPROVALS: PendingApproval[] = [
  { id: "a1", title: "Increase ad budget by 20%", requestedBy: "Alex R.", type: "Budget Change", priority: "high" },
  { id: "a2", title: "New vendor onboarding", requestedBy: "Priya M.", type: "Vendor", priority: "medium" },
  { id: "a3", title: "Process automation rollout", requestedBy: "Sam K.", type: "Process", priority: "low" },
];

function taskStatusBadge(status?: string) {
  const s = (status || "on_track").toLowerCase();
  const map: Record<string, string> = { on_track:"bg-green-100 text-green-700", delayed:"bg-red-100 text-red-600", completed:"bg-blue-100 text-blue-700" };
  const labels: Record<string, string> = { on_track:"On Track", delayed:"Delayed", completed:"Completed" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[s] || map.on_track}`}>{labels[s] || "On Track"}</span>;
}

function roleBadge(role?: string) {
  const r = (role || "coordinator").toLowerCase();
  const map: Record<string, string> = { campaign_manager:"bg-purple-100 text-purple-700", analyst:"bg-blue-100 text-blue-700", coordinator:"bg-gray-100 text-gray-600" };
  const labels: Record<string, string> = { campaign_manager:"Campaign Manager", analyst:"Analyst", coordinator:"Coordinator" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[r] || map.coordinator}`}>{labels[r] || r}</span>;
}

function efficiencyBar(pct?: number) {
  const v = pct ?? 0;
  const color = v >= 90 ? "bg-green-500" : v >= 70 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${v}%` }} />
      </div>
      <span className="text-xs text-gray-700 font-medium">{v}%</span>
    </div>
  );
}

function priorityBadge(p: string) {
  const map: Record<string, string> = { high:"bg-red-100 text-red-600", medium:"bg-yellow-100 text-yellow-700", low:"bg-gray-100 text-gray-500" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[p] || map.low}`}>{p}</span>;
}

export function OperationsTeamClient({
  members,
  activeCampaigns,
  avgEfficiency,
}: {
  members: Member[];
  activeCampaigns: number;
  avgEfficiency: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("campaigns_managed");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [campaignTypeFilter, setCampaignTypeFilter] = useState("all");
  const [taskStatusFilter, setTaskStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>(MOCK_CAMPAIGNS);
  const [approvals, setApprovals] = useState<PendingApproval[]>(MOCK_APPROVALS);
  const [resourceModal, setResourceModal] = useState(false);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const approveCampaign = (id: string) => setCampaigns((prev) => prev.map((c) => c.id === id ? { ...c, status: "approved" } : c));
  const rejectCampaign = (id: string) => setCampaigns((prev) => prev.map((c) => c.id === id ? { ...c, status: "rejected" } : c));
  const approveChange = (id: string) => setApprovals((prev) => prev.filter((a) => a.id !== id));
  const rejectChange = (id: string) => setApprovals((prev) => prev.filter((a) => a.id !== id));

  const filtered = useMemo(() => {
    let list = [...members];
    if (campaignTypeFilter !== "all") list = list.filter((m) => (m.campaign_type || "").toLowerCase() === campaignTypeFilter);
    if (taskStatusFilter !== "all") list = list.filter((m) => (m.task_status || "on_track").toLowerCase() === taskStatusFilter);
    if (roleFilter !== "all") list = list.filter((m) => (m.role || "coordinator").toLowerCase() === roleFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((m) => (m.name || "").toLowerCase().includes(q) || (m.email || "").toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "campaigns_managed") return sortDir === "asc" ? (a.campaigns_managed||0)-(b.campaigns_managed||0) : (b.campaigns_managed||0)-(a.campaigns_managed||0);
      if (sortKey === "efficiency") return sortDir === "asc" ? (a.efficiency||0)-(b.efficiency||0) : (b.efficiency||0)-(a.efficiency||0);
      return sortDir === "asc" ? (a.task_completion_rate||0)-(b.task_completion_rate||0) : (b.task_completion_rate||0)-(a.task_completion_rate||0);
    });
    return list;
  }, [members, campaignTypeFilter, taskStatusFilter, roleFilter, search, sortKey, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every((m) => selected.has(m.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((m) => m.id)));
  const toggleOne = (id: string) => { const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s); };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />) : null;

  const pendingCampaigns = campaigns.filter((c) => c.status === "pending");
  const pendingApprovals = approvals;

  return (
    <div className="space-y-6" onClick={() => setOpenMenu(null)}>
      {/* Resource Allocation Modal */}
      {resourceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setResourceModal(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Resource Allocation</h2>
              <button onClick={() => setResourceModal(false)} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              {[{ label: "Email Campaigns", allocated: 40, used: 28 }, { label: "Social Media", allocated: 30, used: 25 }, { label: "Paid Ads", allocated: 30, used: 18 }].map((r) => (
                <div key={r.label}>
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span className="font-medium">{r.label}</span>
                    <span>{r.used}% / {r.allocated}% allocated</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0a2642] rounded-full" style={{ width: `${(r.used / r.allocated) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-5">
              <Button size="sm" className="bg-[#0a2642] text-white hover:bg-[#0a2642]/90" onClick={() => setResourceModal(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
        <p className="text-sm text-gray-500 mt-1">Manage operations members and track campaign performance</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab.key === "operations" ? "border-[#0a2642] text-[#0a2642]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full"><Briefcase className="h-5 w-5 text-blue-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Total Members</p><p className="text-2xl font-bold text-gray-900">{members.length}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-full"><Megaphone className="h-5 w-5 text-purple-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Active Campaigns</p><p className="text-2xl font-bold text-gray-900">{activeCampaigns}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><Gauge className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Avg Efficiency</p><p className="text-2xl font-bold text-gray-900">{avgEfficiency}%</p></div>
        </CardContent></Card>
      </div>

      {/* Pending Approvals Queue */}
      {pendingApprovals.length > 0 && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <p className="text-sm font-semibold text-gray-900">Pending Approvals</p>
                <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">{pendingApprovals.length}</span>
              </div>
            </div>
            <div className="space-y-2">
              {pendingApprovals.map((ap) => (
                <div key={ap.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-xs font-medium text-gray-900">{ap.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Requested by {ap.requestedBy} · {ap.type}</p>
                    </div>
                    {priorityBadge(ap.priority)}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => approveChange(ap.id)} className="px-3 py-1 rounded text-xs font-medium bg-green-100 text-green-700 hover:bg-green-200">Approve</button>
                    <button onClick={() => rejectChange(ap.id)} className="px-3 py-1 rounded text-xs font-medium bg-red-100 text-red-600 hover:bg-red-200">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Campaign Management */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-purple-500" />
              <p className="text-sm font-semibold text-gray-900">Campaign Management</p>
              {pendingCampaigns.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">{pendingCampaigns.length} pending</span>
              )}
            </div>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => setResourceModal(true)}>
              <Package className="h-3.5 w-3.5" /> Resource Allocation
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500 uppercase tracking-wide">
                  <th className="pb-2 text-left font-medium">Campaign</th>
                  <th className="pb-2 text-left font-medium">Type</th>
                  <th className="pb-2 text-left font-medium">Manager</th>
                  <th className="pb-2 text-left font-medium">Budget</th>
                  <th className="pb-2 text-left font-medium">Status</th>
                  <th className="pb-2 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="py-2.5 pr-4 font-medium text-gray-900">{c.name}</td>
                    <td className="py-2.5 pr-4 text-gray-500">{c.type}</td>
                    <td className="py-2.5 pr-4 text-gray-500">{c.manager}</td>
                    <td className="py-2.5 pr-4 text-gray-700 font-medium">₹{c.budget.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-4">
                      {c.status === "pending" && <span className="px-2 py-0.5 rounded bg-yellow-100 text-yellow-700 font-medium">Pending</span>}
                      {c.status === "approved" && <span className="px-2 py-0.5 rounded bg-green-100 text-green-700 font-medium">Approved</span>}
                      {c.status === "rejected" && <span className="px-2 py-0.5 rounded bg-red-100 text-red-600 font-medium">Rejected</span>}
                    </td>
                    <td className="py-2.5">
                      {c.status === "pending" ? (
                        <div className="flex gap-1.5">
                          <button onClick={() => approveCampaign(c.id)} className="flex items-center gap-1 px-2 py-1 rounded bg-green-100 text-green-700 hover:bg-green-200 font-medium">
                            <CheckCircle className="h-3 w-3" /> Approve
                          </button>
                          <button onClick={() => rejectCampaign(c.id)} className="flex items-center gap-1 px-2 py-1 rounded bg-red-100 text-red-600 hover:bg-red-200 font-medium">
                            <XCircle className="h-3 w-3" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Process Efficiency Metrics */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <p className="text-sm font-semibold text-gray-900">Process Efficiency Metrics</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Avg Task Completion", value: `${Math.round(members.reduce((s, m) => s + (m.task_completion_rate ?? 0), 0) / Math.max(members.length, 1))}%`, color: "text-green-600" },
              { label: "On-Track Tasks", value: `${members.filter((m) => m.task_status === "on_track").length}`, color: "text-blue-600" },
              { label: "Delayed Tasks", value: `${members.filter((m) => m.task_status === "delayed").length}`, color: "text-red-500" },
              { label: "Completed Tasks", value: `${members.filter((m) => m.task_status === "completed").length}`, color: "text-gray-700" },
            ].map((metric) => (
              <div key={metric.label} className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-xs text-gray-400 mb-1">{metric.label}</p>
                <p className={`text-xl font-bold ${metric.color}`}>{metric.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Table Card */}
      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Search members…" value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {selected.size > 0 && <span className="text-xs text-gray-500 self-center">{selected.size} selected</span>}
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><UserPlus className="h-3.5 w-3.5" /> Add Member</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><BarChart2 className="h-3.5 w-3.5" /> Review Efficiency</Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            {[
              { label: "Campaign Type", value: campaignTypeFilter, set: setCampaignTypeFilter, options: [["all","All Types"],["email","Email"],["social_media","Social Media"],["paid_ads","Paid Ads"]] },
              { label: "Task Status", value: taskStatusFilter, set: setTaskStatusFilter, options: [["all","All Status"],["on_track","On Track"],["delayed","Delayed"],["completed","Completed"]] },
              { label: "Member Role", value: roleFilter, set: setRoleFilter, options: [["all","All Roles"],["campaign_manager","Campaign Manager"],["analyst","Analyst"],["coordinator","Coordinator"]] },
            ].map(({ label, value, set, options }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium whitespace-nowrap">{label}:</span>
                <Select value={value} onValueChange={set}>
                  <SelectTrigger className="h-8 text-xs w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" /></th>
                  <th className="px-4 py-3 text-left font-medium">Member</th>
                  <th className="px-4 py-3 text-left font-medium">Role</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("campaigns_managed")}>Campaigns <SortIcon col="campaigns_managed" /></th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("efficiency")}>Efficiency <SortIcon col="efficiency" /></th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("task_completion_rate")}>Task Completion <SortIcon col="task_completion_rate" /></th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-10 text-center text-gray-400 text-sm">No members found.</td></tr>
                ) : filtered.map((m, i) => (
                  <tr key={m.id} className={`hover:bg-gray-50 transition-colors ${selected.has(m.id) ? "bg-blue-50" : ""}`}>
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.has(m.id)} onChange={() => toggleOne(m.id)} className="rounded" /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {(m.name || m.email || "?")[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-xs">{m.name || "—"}</p>
                          <p className="text-gray-400 text-xs font-mono">OT{String(i + 1).padStart(3, "0")}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{roleBadge(m.role)}</td>
                    <td className="px-4 py-3 text-gray-700 text-xs font-medium">{m.campaigns_managed ?? 0}</td>
                    <td className="px-4 py-3">{efficiencyBar(m.efficiency)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${(m.task_completion_rate??0)>=90?"bg-green-500":(m.task_completion_rate??0)>=70?"bg-yellow-400":"bg-red-400"}`} style={{ width: `${m.task_completion_rate??0}%` }} />
                        </div>
                        <span className="text-xs text-gray-700 font-medium">{m.task_completion_rate ?? 0}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{taskStatusBadge(m.task_status)}</td>
                    <td className="px-4 py-3">
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setOpenMenu(openMenu === m.id ? null : m.id)} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {openMenu === m.id && (
                          <div className="absolute right-0 top-7 z-20 w-52 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-xs">
                            <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><ClipboardList className="h-3.5 w-3.5" /> View Tasks</button>
                            <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><CheckCircle className="h-3.5 w-3.5" /> Approve Campaign</button>
                            <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><BarChart2 className="h-3.5 w-3.5" /> Review Efficiency</button>
                            <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Mail className="h-3.5 w-3.5" /> Send Message</button>
                            <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><ShieldCheck className="h-3.5 w-3.5" /> Change Role</button>
                            <div className="border-t border-gray-100 my-1" />
                            <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-red-50 text-red-600"><Trash2 className="h-3.5 w-3.5" /> Remove Member</button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {members.length} members
            {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
