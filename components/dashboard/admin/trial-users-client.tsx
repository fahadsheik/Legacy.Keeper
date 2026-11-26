"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Clock, AlertTriangle, TrendingUp, Bell, CalendarClock,
  Megaphone, Download, ChevronUp, ChevronDown, Search,
  FileText, Users, UserPlus,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminUserActions } from "./admin-user-actions";
import { CreateTrialUserModal } from "./create-trial-user-modal";

type User = {
  id: string;
  email: string;
  name?: string;
  created: string;
  updated: string;
  trial_expiry?: string;
  conversion_probability?: string;
  feature_usage?: string;
  documents_uploaded?: number;
  nominees_added?: number;
};

type SortKey = "expiry" | "conversion";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "all",      label: "All Users",          href: "/admin/dashboard/users" },
  { key: "trial",    label: "Trial Users",         href: "/admin/dashboard/users/trial" },
  { key: "paid",     label: "Paid Subscribers",    href: "/admin/dashboard/users/paid" },
  { key: "trustees", label: "Trustees & Nominees", href: "/admin/dashboard/users/trustees" },
];

const CONV_ORDER: Record<string, number> = { high: 3, medium: 2, low: 1 };

function daysLeft(expiry?: string) {
  if (!expiry) return null;
  return Math.ceil((new Date(expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function convBadge(prob?: string) {
  const p = (prob || "low").toLowerCase();
  const map: Record<string, string> = { high: "bg-green-100 text-green-700", medium: "bg-yellow-100 text-yellow-700", low: "bg-red-100 text-red-600" };
  const pct: Record<string, string> = { high: "75%", medium: "50%", low: "25%" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[p] || map.low}`}>{p.charAt(0).toUpperCase() + p.slice(1)} ({pct[p] || "—"})</span>;
}

function expiryBadge(days: number | null) {
  if (days === null) return <span className="text-gray-400 text-xs">—</span>;
  if (days < 0)  return <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">Expired</span>;
  if (days <= 3) return <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-600">{days}d left</span>;
  if (days <= 7) return <span className="px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-600">{days}d left</span>;
  return <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-600">{days}d left</span>;
}

export function TrialUsersClient({
  users,
  activeTrials,
  expiringSoon,
  conversionRate,
}: {
  users: User[];
  activeTrials: number;
  expiringSoon: number;
  conversionRate: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("expiry");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [daysFilter, setDaysFilter] = useState("all");
  const [featureFilter, setFeatureFilter] = useState("all");
  const [convFilter, setConvFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    let list = [...users];
    if (daysFilter !== "all") {
      list = list.filter((u) => {
        const d = daysLeft(u.trial_expiry);
        if (d === null) return false;
        if (daysFilter === "1-3") return d >= 1 && d <= 3;
        if (daysFilter === "4-7") return d >= 4 && d <= 7;
        return true;
      });
    }
    if (featureFilter !== "all")
      list = list.filter((u) => (u.feature_usage || "").toLowerCase().includes(featureFilter.toLowerCase()));
    if (convFilter !== "all")
      list = list.filter((u) => (u.conversion_probability || "low").toLowerCase() === convFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((u) => (u.name || "").toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "expiry") {
        const da = a.trial_expiry ? new Date(a.trial_expiry).getTime() : Infinity;
        const db = b.trial_expiry ? new Date(b.trial_expiry).getTime() : Infinity;
        return sortDir === "asc" ? da - db : db - da;
      }
      const ca = CONV_ORDER[(a.conversion_probability || "low").toLowerCase()] || 1;
      const cb = CONV_ORDER[(b.conversion_probability || "low").toLowerCase()] || 1;
      return sortDir === "asc" ? ca - cb : cb - ca;
    });
    return list;
  }, [users, daysFilter, featureFilter, convFilter, search, sortKey, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every((u) => selected.has(u.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((u) => u.id)));
  const toggleOne = (id: string) => { const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s); };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />) : null;

  return (
    <div className="space-y-6" onClick={() => {}}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor trial users and drive conversions</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="bg-[#0a2642] hover:bg-[#0a2642]/90 gap-2">
          <UserPlus className="h-4 w-4" /> Create Trial User
        </Button>
      </div>

      <CreateTrialUserModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => { setShowCreateModal(false); window.location.reload(); }}
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "trial" ? "border-[#0a2642] text-[#0a2642]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full"><Clock className="h-5 w-5 text-blue-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Active Trials</p><p className="text-2xl font-bold text-gray-900">{activeTrials}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-orange-100 rounded-full"><AlertTriangle className="h-5 w-5 text-orange-500" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Expiring Soon</p><p className="text-2xl font-bold text-gray-900">{expiringSoon}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><TrendingUp className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Conversion Rate</p><p className="text-2xl font-bold text-gray-900">{conversionRate}%</p></div>
        </CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Search trial users…" value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {selected.size > 0 && <span className="text-xs text-gray-500 self-center">{selected.size} selected</span>}
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Bell className="h-3.5 w-3.5" /> Send Expiry Reminder</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><CalendarClock className="h-3.5 w-3.5" /> Extend Trial</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Megaphone className="h-3.5 w-3.5" /> Conversion Campaign</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Download className="h-3.5 w-3.5" /> Export</Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            {[
              { label: "Days Left", value: daysFilter, set: setDaysFilter, options: [["all","All"],["1-3","1–3 days"],["4-7","4–7 days"]] },
              { label: "Feature Usage", value: featureFilter, set: setFeatureFilter, options: [["all","All Features"],["document","Document Uploads"],["nominee","Nominee Setup"]] },
              { label: "Conversion", value: convFilter, set: setConvFilter, options: [["all","All"],["high","High"],["medium","Medium"],["low","Low"]] },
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
                  <th className="px-4 py-3 text-left font-medium">User</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("expiry")}>
                    Trial Expiry <SortIcon col="expiry" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Days Left</th>
                  <th className="px-4 py-3 text-left font-medium">Engagement</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("conversion")}>
                    Conversion Score <SortIcon col="conversion" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400 text-sm">No trial users found.</td></tr>
                ) : filtered.map((u) => {
                  const days = daysLeft(u.trial_expiry);
                  return (
                    <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${selected.has(u.id) ? "bg-blue-50" : ""}`}>
                      <td className="px-4 py-3"><input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleOne(u.id)} className="rounded" /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold shrink-0">
                            {(u.name || u.email)[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-xs">{u.name || "—"}</p>
                            <p className="text-gray-400 text-xs">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {u.trial_expiry ? new Date(u.trial_expiry).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                      </td>
                      <td className="px-4 py-3">{expiryBadge(days)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1"><FileText className="h-3 w-3" />{u.documents_uploaded ?? 0}</span>
                          <span className="flex items-center gap-1"><Users className="h-3 w-3" />{u.nominees_added ?? 0}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{convBadge(u.conversion_probability)}</td>
                      <td className="px-4 py-3">
                        <AdminUserActions user={u} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {users.length} trial users
            {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
