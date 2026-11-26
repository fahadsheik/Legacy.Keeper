"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  CreditCard, IndianRupee, RefreshCw, PauseCircle, ArrowUpDown,
  Bell, ChevronUp, ChevronDown, Search, Tag, Download,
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
  plan_type?: string;
  status?: string;
  renewal_date?: string;
  ltv?: number | string;
  payment_method?: string;
};

type SortKey = "renewal" | "ltv";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "all",      label: "All Users",          href: "/admin/dashboard/users" },
  { key: "trial",    label: "Trial Users",         href: "/admin/dashboard/users/trial" },
  { key: "paid",     label: "Paid Subscribers",    href: "/admin/dashboard/users/paid" },
  { key: "trustees", label: "Trustees & Nominees", href: "/admin/dashboard/users/trustees" },
];

function planBadge(plan?: string) {
  const p = (plan || "").toLowerCase();
  const map: Record<string, string> = { advanced: "bg-purple-100 text-purple-700", basic: "bg-blue-100 text-blue-700" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[p] || "bg-gray-100 text-gray-600"}`}>{p || "—"}</span>;
}

function statusBadge(status?: string) {
  const s = (status || "active").toLowerCase();
  const map: Record<string, string> = {
    active: "bg-green-100 text-green-700",
    paused: "bg-yellow-100 text-yellow-700",
    inactive: "bg-red-100 text-red-600",
  };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[s] || map.active}`}>{s.charAt(0).toUpperCase() + s.slice(1)}</span>;
}

function renewalUrgency(date?: string) {
  if (!date) return null;
  const days = Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days <= 7) return <span className="ml-1 px-1.5 py-0.5 rounded text-xs bg-red-100 text-red-600">Due soon</span>;
  if (days <= 30) return <span className="ml-1 px-1.5 py-0.5 rounded text-xs bg-orange-50 text-orange-600">This month</span>;
  return null;
}

export function PaidSubscribersClient({
  users,
  paidCount,
  avgLtv,
  retentionRate,
}: {
  users: User[];
  paidCount: number;
  avgLtv: number;
  retentionRate: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("renewal");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [planFilter, setPlanFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    let list = [...users];
    if (planFilter !== "all") list = list.filter((u) => (u.plan_type || "").toLowerCase() === planFilter);
    if (paymentFilter !== "all") list = list.filter((u) => (u.payment_method || "").toLowerCase().includes(paymentFilter));
    if (statusFilter !== "all") list = list.filter((u) => (u.status || "active").toLowerCase() === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((u) => (u.name || "").toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "renewal") {
        const da = a.renewal_date ? new Date(a.renewal_date).getTime() : Infinity;
        const db = b.renewal_date ? new Date(b.renewal_date).getTime() : Infinity;
        return sortDir === "asc" ? da - db : db - da;
      }
      return sortDir === "asc"
        ? (Number(a.ltv) || 0) - (Number(b.ltv) || 0)
        : (Number(b.ltv) || 0) - (Number(a.ltv) || 0);
    });
    return list;
  }, [users, planFilter, paymentFilter, statusFilter, search, sortKey, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every((u) => selected.has(u.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((u) => u.id)));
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
        <p className="text-sm text-gray-500 mt-1">Manage paying customers and maximize retention</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "paid"
                ? "border-[#0a2642] text-[#0a2642]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full"><CreditCard className="h-5 w-5 text-blue-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Paid Users</p><p className="text-2xl font-bold text-gray-900">{paidCount.toLocaleString()}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><IndianRupee className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Avg LTV</p><p className="text-2xl font-bold text-gray-900">₹{avgLtv.toLocaleString("en-IN")}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-full"><RefreshCw className="h-5 w-5 text-purple-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Retention Rate</p><p className="text-2xl font-bold text-gray-900">{retentionRate}%</p></div>
        </CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Search subscribers…" value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {selected.size > 0 && <span className="text-xs text-gray-500 self-center">{selected.size} selected</span>}
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><PauseCircle className="h-3.5 w-3.5" /> Pause Subscription</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><ArrowUpDown className="h-3.5 w-3.5" /> Upgrade / Downgrade</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Bell className="h-3.5 w-3.5" /> Renewal Reminder</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Download className="h-3.5 w-3.5" /> Export</Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            {[
              { label: "Plan", value: planFilter, set: setPlanFilter, options: [["all","All Plans"],["basic","Basic"],["advanced","Advanced"]] },
              { label: "Payment", value: paymentFilter, set: setPaymentFilter, options: [["all","All Methods"],["upi","UPI"],["credit card","Credit Card"]] },
              { label: "Status", value: statusFilter, set: setStatusFilter, options: [["all","All Status"],["active","Active"],["paused","Paused"],["inactive","Inactive"]] },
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
                  <th className="px-4 py-3 text-left font-medium">Subscriber</th>
                  <th className="px-4 py-3 text-left font-medium">Plan</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("renewal")}>
                    Renewal Date <SortIcon col="renewal" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("ltv")}>
                    LTV (₹) <SortIcon col="ltv" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Payment</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-10 text-center text-gray-400 text-sm">No paid subscribers found.</td></tr>
                ) : filtered.map((u) => (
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
                    <td className="px-4 py-3">{planBadge(u.plan_type)}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className="text-gray-500">
                        {u.renewal_date
                          ? new Date(u.renewal_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                          : "—"}
                      </span>
                      {renewalUrgency(u.renewal_date)}
                    </td>
                    <td className="px-4 py-3 text-gray-700 font-medium text-xs">
                      {u.ltv ? `₹${Number(u.ltv).toLocaleString("en-IN")}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs capitalize">{u.payment_method || "—"}</td>
                    <td className="px-4 py-3">{statusBadge(u.status)}</td>
                    <td className="px-4 py-3">
                      <AdminUserActions user={u} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {paidCount.toLocaleString()} paid subscribers
            {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
