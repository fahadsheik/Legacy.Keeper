"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Users, UserCheck, UserX, Download, Mail, UserPlus,
  ChevronUp, ChevronDown, Search,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminUserActions } from "./admin-user-actions";

type User = {
  id: string;
  email: string;
  name?: string;
  created: string;
  updated: string;
  plan_type?: string;
  status?: string;
  referral_source?: string;
  login_count?: number;
  last_login?: string;
};

type SortKey = "name" | "created" | "updated";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "all",      label: "All Users",          href: "/admin/dashboard/users" },
  { key: "trial",    label: "Trial Users",         href: "/admin/dashboard/users/trial" },
  { key: "paid",     label: "Paid Subscribers",    href: "/admin/dashboard/users/paid" },
  { key: "trustees", label: "Trustees & Nominees", href: "/admin/dashboard/users/trustees" },
];

function planBadge(plan?: string) {
  const p = (plan || "free").toLowerCase();
  const map: Record<string, string> = {
    advanced: "bg-purple-100 text-purple-700",
    basic:    "bg-blue-100 text-blue-700",
    free:     "bg-gray-100 text-gray-600",
    trial:    "bg-yellow-100 text-yellow-700",
  };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[p] || map.free}`}>{p}</span>;
}

function statusBadge(status?: string) {
  const s = (status || "active").toLowerCase();
  return s === "inactive"
    ? <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-600">Inactive</span>
    : <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Active</span>;
}

function referralBadge(source?: string) {
  const s = (source || "organic").toLowerCase();
  const map: Record<string, string> = {
    organic:   "bg-emerald-50 text-emerald-700",
    affiliate: "bg-orange-50 text-orange-700",
    "paid ads":"bg-blue-50 text-blue-700",
  };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[s] || map.organic}`}>{s}</span>;
}

function activityScore(loginCount?: number) {
  const n = loginCount || 0;
  if (n >= 20) return { label: "High", cls: "bg-green-100 text-green-700" };
  if (n >= 5)  return { label: "Medium", cls: "bg-yellow-100 text-yellow-700" };
  return { label: "Low", cls: "bg-red-100 text-red-600" };
}

export function AllUsersClient({
  users,
  totalUsers,
  activeUsers,
  inactiveUsers,
}: {
  users: User[];
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("created");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [planFilter, setPlanFilter] = useState("all");
  const [referralFilter, setReferralFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    let list = [...users];
    if (planFilter !== "all") list = list.filter((u) => (u.plan_type || "free").toLowerCase() === planFilter);
    if (referralFilter !== "all") list = list.filter((u) => (u.referral_source || "organic").toLowerCase() === referralFilter);
    if (statusFilter !== "all") list = list.filter((u) => (u.status || "active").toLowerCase() === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((u) => (u.name || "").toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      let av = "", bv = "";
      if (sortKey === "name") { av = a.name || a.email; bv = b.name || b.email; }
      else if (sortKey === "created") { av = a.created; bv = b.created; }
      else { av = a.updated; bv = b.updated; }
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return list;
  }, [users, planFilter, referralFilter, statusFilter, search, sortKey, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every((u) => selected.has(u.id));
  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((u) => u.id)));
  };
  const toggleOne = (id: string) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-sm text-gray-500 mt-1">A comprehensive directory of all platform users</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "all" ? "border-[#0a2642] text-[#0a2642]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full"><Users className="h-5 w-5 text-blue-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Total Users</p><p className="text-2xl font-bold text-gray-900">{totalUsers.toLocaleString()}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><UserCheck className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Active Users</p><p className="text-2xl font-bold text-gray-900">{activeUsers.toLocaleString()}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-red-100 rounded-full"><UserX className="h-5 w-5 text-red-500" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Inactive</p><p className="text-2xl font-bold text-gray-900">{inactiveUsers.toLocaleString()}</p></div>
        </CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input
                type="text" placeholder="Search by name or email…" value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {selected.size > 0 && (
                <span className="text-xs text-gray-500 self-center">{selected.size} selected</span>
              )}
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <UserPlus className="h-3.5 w-3.5" /> Add New User
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" /> Export
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <Mail className="h-3.5 w-3.5" /> Send Communication
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            {[
              { label: "Plan", value: planFilter, set: setPlanFilter, options: [["all","All Plans"],["free","Free"],["basic","Basic"],["advanced","Advanced"],["trial","Trial"]] },
              { label: "Referral", value: referralFilter, set: setReferralFilter, options: [["all","All Sources"],["organic","Organic"],["affiliate","Affiliate"],["paid ads","Paid Ads"]] },
              { label: "Status", value: statusFilter, set: setStatusFilter, options: [["all","All Status"],["active","Active"],["inactive","Inactive"]] },
            ].map(({ label, value, set, options }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium whitespace-nowrap">{label}:</span>
                <Select value={value} onValueChange={set}>
                  <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                  </SelectContent>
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
                  <th className="px-4 py-3 text-left font-medium">Plan</th>
                  <th className="px-4 py-3 text-left font-medium">Referral</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("created")}>
                    Sign-up <SortIcon col="created" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("updated")}>
                    Last Active <SortIcon col="updated" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Activity</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="px-5 py-10 text-center text-gray-400 text-sm">No users found.</td></tr>
                ) : filtered.map((u) => {
                  const score = activityScore(u.login_count);
                  return (
                    <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${selected.has(u.id) ? "bg-blue-50" : ""}`}>
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleOne(u.id)} className="rounded" />
                      </td>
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
                      <td className="px-4 py-3">{planBadge(u.plan_type)}</td>
                      <td className="px-4 py-3">{referralBadge(u.referral_source)}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{new Date(u.created).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{new Date(u.updated).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${score.cls}`}>{score.label}</span>
                      </td>
                      <td className="px-4 py-3">{statusBadge(u.status)}</td>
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
            Showing {filtered.length} of {totalUsers.toLocaleString()} users
            {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
