"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  IndianRupee, TrendingUp, TrendingDown, BarChart2,
  DollarSign, CreditCard, AlertCircle, ChevronUp, ChevronDown,
  Search, MoreHorizontal, Download, CheckCircle, XCircle,
  RefreshCw, Eye, Filter,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type FinanceTab = "revenue" | "payouts" | "pricing";

// ── shared types ──────────────────────────────────────────────
export type RevenueRow = {
  id: string;
  user_name?: string;
  user_email?: string;
  plan?: string;
  amount: number;
  date: string;
  status?: string; // paid | refunded | pending
  source?: string; // subscription | one_time | trial_conversion
};

export type PayoutRow = {
  id: string;
  affiliate_name?: string;
  affiliate_email?: string;
  amount: number;
  commission_rate?: number;
  status?: string; // pending | paid | failed
  payout_method?: string;
  due_date?: string;
};

export type PricingPlan = {
  id: string;
  name: string;
  price: number;
  billing_cycle?: string; // monthly | annual
  active_subscribers?: number;
  status?: string; // active | inactive
};

// ── stat cards data ───────────────────────────────────────────
export type FinanceStats = {
  totalRevenue: number;
  mrrGrowth: number;       // percentage
  churnRate: number;       // percentage
  totalCommissions: number;
  pendingPayouts: number;
  activePlans: number;
};

// ── badge helpers ─────────────────────────────────────────────
function statusBadge(status?: string) {
  const s = (status || "pending").toLowerCase();
  const map: Record<string, string> = {
    paid:      "bg-green-100 text-green-700",
    active:    "bg-green-100 text-green-700",
    pending:   "bg-yellow-100 text-yellow-700",
    refunded:  "bg-gray-100 text-gray-500",
    failed:    "bg-red-100 text-red-600",
    inactive:  "bg-gray-100 text-gray-400",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[s] || map.pending}`}>
      {s.charAt(0).toUpperCase() + s.slice(1)}
    </span>
  );
}

function sourceBadge(source?: string) {
  const s = (source || "").toLowerCase();
  const map: Record<string, string> = {
    subscription:       "bg-blue-50 text-blue-700",
    one_time:           "bg-purple-50 text-purple-700",
    trial_conversion:   "bg-teal-50 text-teal-700",
  };
  const labels: Record<string, string> = {
    subscription: "Subscription", one_time: "One-time", trial_conversion: "Trial Conv.",
  };
  return s ? (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[s] || "bg-gray-100 text-gray-500"}`}>
      {labels[s] || s}
    </span>
  ) : null;
}

function payoutMethodBadge(method?: string) {
  const m = (method || "").toLowerCase();
  const map: Record<string, string> = { upi:"bg-blue-50 text-blue-700", paypal:"bg-indigo-50 text-indigo-700", bank_transfer:"bg-gray-100 text-gray-600" };
  const labels: Record<string, string> = { upi:"UPI", paypal:"PayPal", bank_transfer:"Bank Transfer" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[m] || map.bank_transfer}`}>{labels[m] || m || "—"}</span>;
}

// ── Finance Dashboard Cards (top row) ─────────────────────────
function FinanceCards({ stats }: { stats: FinanceStats }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      <Card className="col-span-1">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-green-100 rounded-full"><IndianRupee className="h-4 w-4 text-green-600" /></div>
            <p className="text-xs text-gray-500 font-medium">Total Revenue</p>
          </div>
          <p className="text-xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString("en-IN")}</p>
        </CardContent>
      </Card>
      <Card className="col-span-1">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-blue-100 rounded-full"><TrendingUp className="h-4 w-4 text-blue-600" /></div>
            <p className="text-xs text-gray-500 font-medium">MRR Growth</p>
          </div>
          <p className="text-xl font-bold text-gray-900 flex items-center gap-1">
            {stats.mrrGrowth}%
            {stats.mrrGrowth >= 0
              ? <TrendingUp className="h-3.5 w-3.5 text-green-500" />
              : <TrendingDown className="h-3.5 w-3.5 text-red-500" />}
          </p>
        </CardContent>
      </Card>
      <Card className="col-span-1">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-red-100 rounded-full"><TrendingDown className="h-4 w-4 text-red-500" /></div>
            <p className="text-xs text-gray-500 font-medium">Churn Rate</p>
          </div>
          <p className="text-xl font-bold text-gray-900">{stats.churnRate}%</p>
        </CardContent>
      </Card>
      <Card className="col-span-1">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-purple-100 rounded-full"><DollarSign className="h-4 w-4 text-purple-600" /></div>
            <p className="text-xs text-gray-500 font-medium">Total Commissions</p>
          </div>
          <p className="text-xl font-bold text-gray-900">₹{stats.totalCommissions.toLocaleString("en-IN")}</p>
        </CardContent>
      </Card>
      <Card className="col-span-1">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-yellow-100 rounded-full"><AlertCircle className="h-4 w-4 text-yellow-500" /></div>
            <p className="text-xs text-gray-500 font-medium">Pending Payouts</p>
          </div>
          <p className="text-xl font-bold text-gray-900">₹{stats.pendingPayouts.toLocaleString("en-IN")}</p>
        </CardContent>
      </Card>
      <Card className="col-span-1">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-teal-100 rounded-full"><CreditCard className="h-4 w-4 text-teal-600" /></div>
            <p className="text-xs text-gray-500 font-medium">Active Plans</p>
          </div>
          <p className="text-xl font-bold text-gray-900">{stats.activePlans}</p>
        </CardContent>
      </Card>
    </div>
  );
}

// ── TABS ──────────────────────────────────────────────────────
const TABS: { key: FinanceTab; label: string; href: string }[] = [
  { key: "revenue",  label: "Revenue Reports",    href: "/admin/dashboard/finance/revenue" },
  { key: "payouts",  label: "Commission Payouts", href: "/admin/dashboard/finance/payouts" },
  { key: "pricing",  label: "Pricing Management", href: "/admin/dashboard/finance/pricing" },
];

// ── REVENUE TABLE ─────────────────────────────────────────────
function RevenueTable({ rows }: { rows: RevenueRow[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...rows];
    if (statusFilter !== "all") list = list.filter((r) => (r.status || "").toLowerCase() === statusFilter);
    if (sourceFilter !== "all") list = list.filter((r) => (r.source || "").toLowerCase() === sourceFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((r) => (r.user_name || "").toLowerCase().includes(q) || (r.user_email || "").toLowerCase().includes(q));
    }
    list.sort((a, b) => sortDir === "asc" ? a.amount - b.amount : b.amount - a.amount);
    return list;
  }, [rows, statusFilter, sourceFilter, search, sortDir]);

  const total = filtered.reduce((s, r) => s + r.amount, 0);

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <Search className="h-4 w-4 text-gray-400 shrink-0" />
            <input type="text" placeholder="Search by user…" value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Download className="h-3.5 w-3.5" /> Export CSV</Button>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Filter className="h-3.5 w-3.5" /> Date Range</Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
          {[
            { label: "Status", value: statusFilter, set: setStatusFilter, options: [["all","All Status"],["paid","Paid"],["pending","Pending"],["refunded","Refunded"]] },
            { label: "Source", value: sourceFilter, set: setSourceFilter, options: [["all","All Sources"],["subscription","Subscription"],["one_time","One-time"],["trial_conversion","Trial Conv."]] },
          ].map(({ label, value, set, options }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">{label}:</span>
              <Select value={value} onValueChange={set}>
                <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
                <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
          <div className="ml-auto text-xs text-gray-500 self-center">
            Total: <span className="font-semibold text-gray-900">₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" onClick={() => setOpenMenu(null)}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-medium">User</th>
                <th className="px-4 py-3 text-left font-medium">Plan</th>
                <th className="px-4 py-3 text-left font-medium">Source</th>
                <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => setSortDir((d) => d === "asc" ? "desc" : "asc")}>
                  Amount {sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />}
                </th>
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400 text-sm">No revenue records found.</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        {(r.user_name || r.user_email || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-xs">{r.user_name || "—"}</p>
                        <p className="text-gray-400 text-xs">{r.user_email || ""}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700 font-medium">{r.plan || "—"}</td>
                  <td className="px-4 py-3">{sourceBadge(r.source)}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-gray-900">
                    <span className="flex items-center gap-0.5"><IndianRupee className="h-3 w-3" />{r.amount.toLocaleString("en-IN")}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{r.date}</td>
                  <td className="px-4 py-3">{statusBadge(r.status)}</td>
                  <td className="px-4 py-3">
                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setOpenMenu(openMenu === r.id ? null : r.id)} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {openMenu === r.id && (
                        <div className="absolute right-0 top-7 z-20 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-xs">
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Eye className="h-3.5 w-3.5" /> View Invoice</button>
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Download className="h-3.5 w-3.5" /> Download Receipt</button>
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><RefreshCw className="h-3.5 w-3.5" /> Issue Refund</button>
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
          Showing {filtered.length} of {rows.length} transactions
        </div>
      </CardContent>
    </Card>
  );
}

// ── PAYOUTS TABLE ─────────────────────────────────────────────
function PayoutsTable({ rows }: { rows: PayoutRow[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...rows];
    if (statusFilter !== "all") list = list.filter((r) => (r.status || "pending").toLowerCase() === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((r) => (r.affiliate_name || "").toLowerCase().includes(q) || (r.affiliate_email || "").toLowerCase().includes(q));
    }
    return list;
  }, [rows, statusFilter, search]);

  const pendingTotal = rows.filter((r) => r.status === "pending").reduce((s, r) => s + r.amount, 0);
  const allSelected = filtered.length > 0 && filtered.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((r) => r.id)));
  const toggleOne = (id: string) => { const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s); };

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <Search className="h-4 w-4 text-gray-400 shrink-0" />
            <input type="text" placeholder="Search affiliate…" value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            {selected.size > 0 && (
              <>
                <span className="text-xs text-gray-500">{selected.size} selected</span>
                <Button size="sm" className="gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white">
                  <CheckCircle className="h-3.5 w-3.5" /> Pay Selected
                </Button>
              </>
            )}
            <span className="text-xs text-yellow-700 bg-yellow-50 px-2 py-1 rounded font-medium">
              Pending: ₹{pendingTotal.toLocaleString("en-IN")}
            </span>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Download className="h-3.5 w-3.5" /> Export</Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Status:</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                {[["all","All"],["pending","Pending"],["paid","Paid"],["failed","Failed"]].map(([v,l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" onClick={() => setOpenMenu(null)}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" /></th>
                <th className="px-4 py-3 text-left font-medium">Affiliate</th>
                <th className="px-4 py-3 text-left font-medium">Commission Rate</th>
                <th className="px-4 py-3 text-left font-medium">Amount</th>
                <th className="px-4 py-3 text-left font-medium">Payout Method</th>
                <th className="px-4 py-3 text-left font-medium">Due Date</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-gray-400 text-sm">No payout records found.</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={r.id} className={`hover:bg-gray-50 transition-colors ${selected.has(r.id) ? "bg-blue-50" : ""}`}>
                  <td className="px-4 py-3"><input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleOne(r.id)} className="rounded" /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        {(r.affiliate_name || r.affiliate_email || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-xs">{r.affiliate_name || "—"}</p>
                        <p className="text-gray-400 text-xs font-mono">AF{String(i + 1).padStart(3, "0")}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700 font-medium">{r.commission_rate != null ? `${r.commission_rate}%` : "—"}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-gray-900">
                    <span className="flex items-center gap-0.5"><IndianRupee className="h-3 w-3" />{r.amount.toLocaleString("en-IN")}</span>
                  </td>
                  <td className="px-4 py-3">{payoutMethodBadge(r.payout_method)}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{r.due_date || "—"}</td>
                  <td className="px-4 py-3">{statusBadge(r.status)}</td>
                  <td className="px-4 py-3">
                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setOpenMenu(openMenu === r.id ? null : r.id)} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {openMenu === r.id && (
                        <div className="absolute right-0 top-7 z-20 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-xs">
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><CheckCircle className="h-3.5 w-3.5" /> Mark as Paid</button>
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Eye className="h-3.5 w-3.5" /> View Details</button>
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><RefreshCw className="h-3.5 w-3.5" /> Retry Payment</button>
                          <div className="border-t border-gray-100 my-1" />
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-red-50 text-red-600"><XCircle className="h-3.5 w-3.5" /> Cancel Payout</button>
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
          Showing {filtered.length} of {rows.length} payouts
          {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
        </div>
      </CardContent>
    </Card>
  );
}

// ── PRICING TABLE ─────────────────────────────────────────────
function PricingTable({ plans }: { plans: PricingPlan[] }) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-900">Pricing Plans</p>
          <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] text-white hover:bg-[#0a2642]/90">
            + Add Plan
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" onClick={() => setOpenMenu(null)}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-medium">Plan Name</th>
                <th className="px-4 py-3 text-left font-medium">Price</th>
                <th className="px-4 py-3 text-left font-medium">Billing Cycle</th>
                <th className="px-4 py-3 text-left font-medium">Active Subscribers</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {plans.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-gray-400 text-sm">No pricing plans found.</td></tr>
              ) : plans.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-900 text-sm">{p.name}</p>
                    <p className="text-gray-400 text-xs font-mono">{p.id}</p>
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-gray-900">
                    <span className="flex items-center gap-0.5"><IndianRupee className="h-3.5 w-3.5" />{p.price.toLocaleString("en-IN")}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${p.billing_cycle === "annual" ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
                      {p.billing_cycle || "monthly"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">{p.active_subscribers ?? 0}</span>
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#0a2642] rounded-full" style={{ width: `${Math.min((p.active_subscribers ?? 0) / 100 * 100, 100)}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{statusBadge(p.status)}</td>
                  <td className="px-4 py-3">
                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {openMenu === p.id && (
                        <div className="absolute right-0 top-7 z-20 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-xs">
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Eye className="h-3.5 w-3.5" /> View Plan</button>
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><RefreshCw className="h-3.5 w-3.5" /> Edit Plan</button>
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><BarChart2 className="h-3.5 w-3.5" /> View Analytics</button>
                          <div className="border-t border-gray-100 my-1" />
                          <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-red-50 text-red-600"><XCircle className="h-3.5 w-3.5" /> Deactivate</button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

// ── MAIN EXPORT ───────────────────────────────────────────────
export function FinanceDashboardClient({
  tab,
  stats,
  revenueRows = [],
  payoutRows = [],
  pricingPlans = [],
}: {
  tab: FinanceTab;
  stats: FinanceStats;
  revenueRows?: RevenueRow[];
  payoutRows?: PayoutRow[];
  pricingPlans?: PricingPlan[];
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Finance Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Revenue, commissions, and pricing management</p>
      </div>

      {/* Finance Cards */}
      <FinanceCards stats={stats} />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((t) => (
          <Link key={t.key} href={t.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${t.key === tab ? "border-[#0a2642] text-[#0a2642]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}>
            {t.label}
          </Link>
        ))}
      </div>

      {/* Tab content */}
      {tab === "revenue"  && <RevenueTable rows={revenueRows} />}
      {tab === "payouts"  && <PayoutsTable rows={payoutRows} />}
      {tab === "pricing"  && <PricingTable plans={pricingPlans} />}
    </div>
  );
}
