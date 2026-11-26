"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  TrendingUp, Users, Percent, Search, MoreHorizontal,
  UserPlus, CheckCircle, BarChart2, ChevronUp, ChevronDown,
  Mail, Ban, IndianRupee, Eye, Copy, RefreshCw, X,
  AlertCircle, FileText, DollarSign,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Affiliate = {
  id: string;
  name?: string;
  email?: string;
  status?: string;
  tier?: string;
  payout_method?: string;
  total_signups?: number;
  conversion_rate?: number;
  commission_earned?: number;
  commission_rate?: number; // percentage e.g. 15
  referral_code?: string;
  created: string;
};

type PendingApplication = {
  id: string;
  name: string;
  email: string;
  website?: string;
  appliedAt: string;
};

type PaymentDispute = {
  id: string;
  affiliateName: string;
  amount: number;
  reason: string;
  status: "open" | "resolved";
};

type SortKey = "total_signups" | "conversion_rate" | "commission_earned";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "support",    label: "Support Team",      href: "/admin/dashboard/team/support" },
  { key: "operations", label: "Operations Team",   href: "/admin/dashboard/team/operations" },
  { key: "affiliates", label: "Affiliate Program", href: "/admin/dashboard/team/affiliates" },
];

const MOCK_APPLICATIONS: PendingApplication[] = [
  { id: "p1", name: "Ravi Sharma", email: "ravi@example.com", website: "raviblogs.in", appliedAt: "2 days ago" },
  { id: "p2", name: "Meena Patel", email: "meena@example.com", website: "meenatips.com", appliedAt: "5 days ago" },
];

const MOCK_DISPUTES: PaymentDispute[] = [
  { id: "d1", affiliateName: "Ravi Sharma", amount: 4500, reason: "Commission not credited for March", status: "open" },
  { id: "d2", affiliateName: "Meena Patel", amount: 2200, reason: "Incorrect payout amount", status: "open" },
];

function statusBadge(status?: string) {
  const s = (status || "pending").toLowerCase();
  const map: Record<string, string> = { active:"bg-green-100 text-green-700", pending:"bg-yellow-100 text-yellow-700", suspended:"bg-red-100 text-red-600" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[s] || map.pending}`}>{s.charAt(0).toUpperCase() + s.slice(1)}</span>;
}

function tierBadge(tier?: string) {
  const t = (tier || "bronze").toLowerCase();
  const map: Record<string, string> = { gold:"bg-yellow-100 text-yellow-700", silver:"bg-gray-200 text-gray-700", bronze:"bg-orange-100 text-orange-700" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[t] || map.bronze}`}>{t.charAt(0).toUpperCase() + t.slice(1)}</span>;
}

function payoutBadge(method?: string) {
  const m = (method || "").toLowerCase();
  const map: Record<string, string> = { upi:"bg-blue-50 text-blue-700", paypal:"bg-indigo-50 text-indigo-700", bank_transfer:"bg-gray-100 text-gray-600" };
  const labels: Record<string, string> = { upi:"UPI", paypal:"PayPal", bank_transfer:"Bank Transfer" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[m] || map.bank_transfer}`}>{labels[m] || m || "—"}</span>;
}

// Commission Edit Modal
function CommissionModal({ affiliate, onClose }: { affiliate: Affiliate; onClose: () => void }) {
  const [rate, setRate] = useState(String(affiliate.commission_rate ?? 15));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Adjust Commission Rate</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">Affiliate: <span className="font-medium text-gray-800">{affiliate.name || affiliate.email}</span></p>
        <div className="flex items-center gap-3">
          <input
            type="number" min={0} max={100} value={rate} onChange={(e) => setRate(e.target.value)}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0a2642]/20"
          />
          <span className="text-sm text-gray-500 font-medium">%</span>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" className="bg-[#0a2642] text-white hover:bg-[#0a2642]/90" onClick={onClose}>Save</Button>
        </div>
      </div>
    </div>
  );
}

export function AffiliateProgramClient({
  affiliates,
  activeAffiliates,
  avgConversionRate,
}: {
  affiliates: Affiliate[];
  activeAffiliates: number;
  avgConversionRate: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("total_signups");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [payoutFilter, setPayoutFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [commissionAffiliate, setCommissionAffiliate] = useState<Affiliate | null>(null);
  const [applications, setApplications] = useState<PendingApplication[]>(MOCK_APPLICATIONS);
  const [disputes, setDisputes] = useState<PaymentDispute[]>(MOCK_DISPUTES);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const approveApplication = (id: string) => setApplications((prev) => prev.filter((a) => a.id !== id));
  const rejectApplication = (id: string) => setApplications((prev) => prev.filter((a) => a.id !== id));
  const resolveDispute = (id: string) => setDisputes((prev) => prev.map((d) => d.id === id ? { ...d, status: "resolved" } : d));

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const filtered = useMemo(() => {
    let list = [...affiliates];
    if (statusFilter !== "all") list = list.filter((a) => (a.status || "pending").toLowerCase() === statusFilter);
    if (tierFilter !== "all") list = list.filter((a) => (a.tier || "bronze").toLowerCase() === tierFilter);
    if (payoutFilter !== "all") list = list.filter((a) => (a.payout_method || "").toLowerCase() === payoutFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((a) => (a.name || "").toLowerCase().includes(q) || (a.email || "").toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "total_signups") return sortDir === "asc" ? (a.total_signups||0)-(b.total_signups||0) : (b.total_signups||0)-(a.total_signups||0);
      if (sortKey === "conversion_rate") return sortDir === "asc" ? (a.conversion_rate||0)-(b.conversion_rate||0) : (b.conversion_rate||0)-(a.conversion_rate||0);
      return sortDir === "asc" ? (a.commission_earned||0)-(b.commission_earned||0) : (b.commission_earned||0)-(a.commission_earned||0);
    });
    return list;
  }, [affiliates, statusFilter, tierFilter, payoutFilter, search, sortKey, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every((a) => selected.has(a.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((a) => a.id)));
  const toggleOne = (id: string) => { const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s); };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />) : null;

  const openDisputes = disputes.filter((d) => d.status === "open");

  return (
    <div className="space-y-6" onClick={() => setOpenMenu(null)}>
      {commissionAffiliate && <CommissionModal affiliate={commissionAffiliate} onClose={() => setCommissionAffiliate(null)} />}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
        <p className="text-sm text-gray-500 mt-1">Manage affiliate partners and track performance</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab.key === "affiliates" ? "border-[#0a2642] text-[#0a2642]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full"><Users className="h-5 w-5 text-blue-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Total Affiliates</p><p className="text-2xl font-bold text-gray-900">{affiliates.length}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><TrendingUp className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Active Affiliates</p><p className="text-2xl font-bold text-gray-900">{activeAffiliates}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-full"><Percent className="h-5 w-5 text-purple-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Avg Conv. Rate</p><p className="text-2xl font-bold text-gray-900">{avgConversionRate}%</p></div>
        </CardContent></Card>
      </div>

      {/* Pending Applications */}
      {applications.length > 0 && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              <p className="text-sm font-semibold text-gray-900">Pending Applications</p>
              <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">{applications.length}</span>
            </div>
            <div className="space-y-2">
              {applications.map((app) => (
                <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {app.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-900">{app.name}</p>
                      <p className="text-xs text-gray-400">{app.email}{app.website ? ` · ${app.website}` : ""} · Applied {app.appliedAt}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => approveApplication(app.id)} className="px-3 py-1 rounded text-xs font-medium bg-green-100 text-green-700 hover:bg-green-200">Approve</button>
                    <button onClick={() => rejectApplication(app.id)} className="px-3 py-1 rounded text-xs font-medium bg-red-100 text-red-600 hover:bg-red-200">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Disputes */}
      {openDisputes.length > 0 && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="h-4 w-4 text-red-500" />
              <p className="text-sm font-semibold text-gray-900">Payment Disputes</p>
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-medium">{openDisputes.length} open</span>
            </div>
            <div className="space-y-2">
              {openDisputes.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs font-medium text-gray-900">{d.affiliateName}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{d.reason}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-gray-700 flex items-center gap-0.5">
                      <IndianRupee className="h-3 w-3" />{d.amount.toLocaleString("en-IN")}
                    </span>
                    <button onClick={() => resolveDispute(d.id)} className="px-3 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 hover:bg-blue-200">Resolve</button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Table Card */}
      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Search affiliates…" value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {selected.size > 0 && <span className="text-xs text-gray-500 self-center">{selected.size} selected</span>}
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><UserPlus className="h-3.5 w-3.5" /> Add Affiliate</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><FileText className="h-3.5 w-3.5" /> Marketing Materials</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><BarChart2 className="h-3.5 w-3.5" /> Performance</Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            {[
              { label: "Status", value: statusFilter, set: setStatusFilter, options: [["all","All Status"],["active","Active"],["pending","Pending"],["suspended","Suspended"]] },
              { label: "Tier", value: tierFilter, set: setTierFilter, options: [["all","All Tiers"],["gold","Gold"],["silver","Silver"],["bronze","Bronze"]] },
              { label: "Payout", value: payoutFilter, set: setPayoutFilter, options: [["all","All Methods"],["upi","UPI"],["paypal","PayPal"],["bank_transfer","Bank Transfer"]] },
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
                  <th className="px-4 py-3 text-left font-medium">Affiliate</th>
                  <th className="px-4 py-3 text-left font-medium">Tier</th>
                  <th className="px-4 py-3 text-left font-medium">Referral Code</th>
                  <th className="px-4 py-3 text-left font-medium">Commission Rate</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("total_signups")}>Sign-ups <SortIcon col="total_signups" /></th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("conversion_rate")}>Conv. Rate <SortIcon col="conversion_rate" /></th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("commission_earned")}>Commission <SortIcon col="commission_earned" /></th>
                  <th className="px-4 py-3 text-left font-medium">Payout</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={11} className="px-5 py-10 text-center text-gray-400 text-sm">No affiliates found.</td></tr>
                ) : filtered.map((a, i) => {
                  const code = a.referral_code || `REF${String(i + 1).padStart(4, "0")}`;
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
                            <p className="text-gray-400 text-xs font-mono">AF{String(i + 1).padStart(3, "0")}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{tierBadge(a.tier)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-0.5 rounded">{code}</span>
                          <button onClick={() => copyCode(code, a.id)} className="text-gray-400 hover:text-blue-500" title="Copy code">
                            {copiedCode === a.id ? <CheckCircle className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                          <button className="text-gray-400 hover:text-blue-500" title="Regenerate code">
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setCommissionAffiliate(a)}
                          className="flex items-center gap-1 text-xs font-medium text-gray-700 hover:text-blue-600 group"
                        >
                          {a.commission_rate ?? 15}%
                          <span className="text-[10px] text-blue-400 opacity-0 group-hover:opacity-100 ml-1">edit</span>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-gray-700 text-xs font-medium">{a.total_signups ?? 0}</td>
                      <td className="px-4 py-3 text-gray-700 text-xs font-medium">{a.conversion_rate != null ? `${a.conversion_rate.toFixed(1)}%` : "—"}</td>
                      <td className="px-4 py-3 text-gray-700 text-xs font-medium">
                        {a.commission_earned != null
                          ? <span className="flex items-center gap-0.5"><IndianRupee className="h-3 w-3" />{Number(a.commission_earned).toLocaleString("en-IN")}</span>
                          : "—"}
                      </td>
                      <td className="px-4 py-3">{payoutBadge(a.payout_method)}</td>
                      <td className="px-4 py-3">{statusBadge(a.status)}</td>
                      <td className="px-4 py-3">
                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => setOpenMenu(openMenu === a.id ? null : a.id)} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                          {openMenu === a.id && (
                            <div className="absolute right-0 top-7 z-20 w-52 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-xs">
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Eye className="h-3.5 w-3.5" /> View Profile</button>
                              <button onClick={() => { setCommissionAffiliate(a); setOpenMenu(null); }} className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><IndianRupee className="h-3.5 w-3.5" /> Adjust Commission</button>
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><CheckCircle className="h-3.5 w-3.5" /> Approve Application</button>
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><BarChart2 className="h-3.5 w-3.5" /> Review Performance</button>
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><FileText className="h-3.5 w-3.5" /> Marketing Materials</button>
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"><Mail className="h-3.5 w-3.5" /> Send Message</button>
                              <div className="border-t border-gray-100 my-1" />
                              <button className="flex items-center gap-2 w-full px-3 py-2 hover:bg-red-50 text-red-600"><Ban className="h-3.5 w-3.5" /> Suspend Affiliate</button>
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
            Showing {filtered.length} of {affiliates.length} affiliates
            {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
