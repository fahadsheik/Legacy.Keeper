"use client";

import { useState, useMemo } from "react";
import { AffiliateTabs } from "./affiliate-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import {
  IndianRupee, CheckCircle2, Clock, XCircle, Download,
  Search, ArrowUpDown, ChevronUp, ChevronDown, CalendarClock,
  SlidersHorizontal, Send, AlertTriangle,
} from "lucide-react";

type PaymentStatus = "Paid" | "Pending" | "Failed" | "Processing";
type AffiliateTier = "Gold" | "Silver" | "Bronze";

interface CommissionRecord {
  id: string; affiliateId: string; name: string; tier: AffiliateTier;
  commissionAmount: number; commissionRate: number;
  conversions: number; paymentStatus: PaymentStatus;
  paymentDate: string | null; paymentMethod: string;
  period: string; notes?: string;
}

const COMMISSIONS: CommissionRecord[] = [
  { id: "c01", affiliateId: "A001", name: "Priya Sharma",   tier: "Gold",   commissionAmount: 8400,  commissionRate: 12, conversions: 9,  paymentStatus: "Paid",       paymentDate: "2025-03-29", paymentMethod: "UPI",           period: "Mar 2025" },
  { id: "c02", affiliateId: "A002", name: "Rahul Verma",    tier: "Gold",   commissionAmount: 6200,  commissionRate: 12, conversions: 7,  paymentStatus: "Pending",    paymentDate: null,         paymentMethod: "Bank Transfer", period: "Apr 2025" },
  { id: "c03", affiliateId: "A003", name: "Ananya Patel",   tier: "Silver", commissionAmount: 4500,  commissionRate: 10, conversions: 5,  paymentStatus: "Pending",    paymentDate: null,         paymentMethod: "UPI",           period: "Apr 2025" },
  { id: "c04", affiliateId: "A004", name: "Vikram Singh",   tier: "Silver", commissionAmount: 3600,  commissionRate: 10, conversions: 4,  paymentStatus: "Processing", paymentDate: null,         paymentMethod: "UPI",           period: "Apr 2025", notes: "Payment initiated" },
  { id: "c05", affiliateId: "A005", name: "Meera Nair",     tier: "Bronze", commissionAmount: 2700,  commissionRate: 8,  conversions: 3,  paymentStatus: "Paid",       paymentDate: "2025-03-29", paymentMethod: "Bank Transfer", period: "Mar 2025" },
  { id: "c06", affiliateId: "A006", name: "Aditya Joshi",   tier: "Bronze", commissionAmount: 1800,  commissionRate: 8,  conversions: 2,  paymentStatus: "Pending",    paymentDate: null,         paymentMethod: "UPI",           period: "Apr 2025" },
  { id: "c07", affiliateId: "A009", name: "Sneha Kulkarni", tier: "Silver", commissionAmount: 3600,  commissionRate: 10, conversions: 4,  paymentStatus: "Paid",       paymentDate: "2025-03-29", paymentMethod: "UPI",           period: "Mar 2025" },
  { id: "c08", affiliateId: "A001", name: "Priya Sharma",   tier: "Gold",   commissionAmount: 7200,  commissionRate: 12, conversions: 8,  paymentStatus: "Paid",       paymentDate: "2025-02-28", paymentMethod: "UPI",           period: "Feb 2025" },
  { id: "c09", affiliateId: "A002", name: "Rahul Verma",    tier: "Gold",   commissionAmount: 5400,  commissionRate: 12, conversions: 6,  paymentStatus: "Paid",       paymentDate: "2025-02-28", paymentMethod: "Bank Transfer", period: "Feb 2025" },
  { id: "c10", affiliateId: "A008", name: "Rohan Das",      tier: "Bronze", commissionAmount: 900,   commissionRate: 8,  conversions: 1,  paymentStatus: "Failed",     paymentDate: "2025-03-01", paymentMethod: "Bank Transfer", period: "Feb 2025", notes: "Bank account invalid" },
];

const monthlyPayouts = [
  { month: "Nov", paid: 12000, pending: 3000 },
  { month: "Dec", paid: 15000, pending: 4000 },
  { month: "Jan", paid: 18000, pending: 5000 },
  { month: "Feb", paid: 21000, pending: 4500 },
  { month: "Mar", paid: 24000, pending: 6200 },
  { month: "Apr", paid: 0,     pending: 6200 },
];

type SortKey = "paymentDate" | "commissionAmount" | "name";

const statusConfig: Record<PaymentStatus, { badge: string; icon: React.ElementType }> = {
  Paid:       { badge: "bg-green-100 text-green-700",  icon: CheckCircle2 },
  Pending:    { badge: "bg-amber-100 text-amber-700",  icon: Clock },
  Failed:     { badge: "bg-red-100 text-red-700",      icon: XCircle },
  Processing: { badge: "bg-blue-100 text-blue-700",    icon: Clock },
};

const tierConfig: Record<AffiliateTier, string> = {
  Gold:   "bg-amber-100 text-amber-700",
  Silver: "bg-gray-100 text-gray-700",
  Bronze: "bg-orange-100 text-orange-700",
};

export function CommissionManagementClient() {
  const [sortKey, setSortKey] = useState<SortKey>("paymentDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterTier, setFilterTier] = useState("all");
  const [filterPeriod, setFilterPeriod] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...COMMISSIONS];
    if (filterStatus !== "all") list = list.filter(c => c.paymentStatus === filterStatus);
    if (filterTier !== "all") list = list.filter(c => c.tier === filterTier);
    if (filterPeriod !== "all") list = list.filter(c => c.period === filterPeriod);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.affiliateId.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "name") {
        return sortDir === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      }
      if (sortKey === "paymentDate") {
        const av = a.paymentDate ?? "9999"; const bv = b.paymentDate ?? "9999";
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === "asc" ? a.commissionAmount - b.commissionAmount : b.commissionAmount - a.commissionAmount;
    });
    return list;
  }, [filterStatus, filterTier, filterPeriod, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s);
  };
  const allSelected = filtered.length > 0 && filtered.every(c => selected.has(c.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map(c => c.id)));

  const totalPaid     = COMMISSIONS.filter(c => c.paymentStatus === "Paid").reduce((s, c) => s + c.commissionAmount, 0);
  const totalPending  = COMMISSIONS.filter(c => c.paymentStatus === "Pending").reduce((s, c) => s + c.commissionAmount, 0);
  const affiliatesPaid = new Set(COMMISSIONS.filter(c => c.paymentStatus === "Paid").map(c => c.affiliateId)).size;

  const handleExport = () => {
    const csv = [
      ["Affiliate ID","Name","Tier","Commission (₹)","Rate %","Conversions","Payment Status","Payment Date","Payment Method","Period"],
      ...COMMISSIONS.map(c => [c.affiliateId, c.name, c.tier, c.commissionAmount, c.commissionRate, c.conversions, c.paymentStatus, c.paymentDate ?? "—", c.paymentMethod, c.period]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "commission-management.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-40" />}
    </button>
  );

  const periods = [...new Set(COMMISSIONS.map(c => c.period))];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Affiliate Program</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage commission payouts and payment history</p>
      </div>

      <AffiliateTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Paid",      value: `₹${(totalPaid/1000).toFixed(0)}K`,    icon: CheckCircle2, color: "text-green-600",  bg: "bg-green-50" },
          { label: "Pending",         value: `₹${(totalPending/1000).toFixed(1)}K`, icon: Clock,        color: "text-amber-600",  bg: "bg-amber-50" },
          { label: "Affiliates Paid", value: affiliatesPaid,                         icon: IndianRupee,  color: "text-blue-600",   bg: "bg-blue-50" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${k.bg}`}><Icon className={`h-5 w-5 ${k.color}`} /></div>
                <div>
                  <p className={`text-2xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-sm text-muted-foreground">{k.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90">
          <Send className="h-3.5 w-3.5" /> Approve Payout
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Adjust Commission
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Payment History
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <CalendarClock className="h-3.5 w-3.5" /> Schedule Payment
        </Button>
        {selected.size > 0 && (
          <span className="text-xs text-muted-foreground ml-2">{selected.size} selected</span>
        )}
      </div>

      {/* Chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3">Monthly Payout History — Paid vs Pending</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyPayouts} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${v/1000}K`} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="paid"    name="Paid"    fill="#22c55e" radius={[3, 3, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by affiliate name or ID…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
              <SelectTrigger className="h-8 text-xs w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="paymentDate">Payout Date (Soonest)</SelectItem>
                <SelectItem value="commissionAmount">Commission Amount (High–Low)</SelectItem>
                <SelectItem value="name">Name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {COMMISSIONS.length}</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Payment Status", value: filterStatus, set: setFilterStatus,
              options: [["all","All Status"],["Paid","Paid"],["Pending","Pending"],["Processing","Processing"],["Failed","Failed"]] },
            { label: "Tier", value: filterTier, set: setFilterTier,
              options: [["all","All Tiers"],["Gold","Gold"],["Silver","Silver"],["Bronze","Bronze"]] },
            { label: "Period", value: filterPeriod, set: setFilterPeriod,
              options: [["all","All Periods"], ...periods.map(p => [p, p])] },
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
                <th className="px-4 py-3 w-8"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" /></th>
                <th className="px-4 py-3 text-left font-semibold">Affiliate ID</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Name" /></th>
                <th className="px-4 py-3 text-left font-semibold">Tier</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="commissionAmount" label="Commission (₹)" /></th>
                <th className="px-4 py-3 text-left font-semibold">Rate / Conversions</th>
                <th className="px-4 py-3 text-left font-semibold">Payment Status</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="paymentDate" label="Payment Date" /></th>
                <th className="px-4 py-3 text-left font-semibold">Method / Period</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-400">No commission records match your filters.</td></tr>
              ) : filtered.map(c => {
                const sCfg = statusConfig[c.paymentStatus];
                const SIcon = sCfg.icon;
                return (
                  <tr key={c.id} className={`hover:bg-gray-50 transition-colors ${selected.has(c.id) ? "bg-blue-50" : c.paymentStatus === "Failed" ? "bg-red-50/30" : ""}`}>
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleSelect(c.id)} className="rounded" /></td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-[#0a2642]">{c.affiliateId}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">{c.name[0]}</div>
                        <span className="text-sm font-semibold text-gray-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-xs border-0 ${tierConfig[c.tier]}`}>{c.tier}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-gray-900">₹{c.commissionAmount.toLocaleString("en-IN")}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-muted-foreground">{c.commissionRate}% rate</p>
                      <p className="text-xs text-muted-foreground">{c.conversions} conversions</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        <Badge className={`text-xs border-0 flex items-center gap-1 w-fit ${sCfg.badge}`}>
                          <SIcon className="h-3 w-3" />{c.paymentStatus}
                        </Badge>
                        {c.notes && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3 text-amber-500" />{c.notes}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {c.paymentDate
                        ? new Date(c.paymentDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                        : <span className="text-amber-600 font-medium">Awaiting</span>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-muted-foreground">{c.paymentMethod}</p>
                      <Badge variant="outline" className="text-xs mt-0.5">{c.period}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {c.paymentStatus === "Pending" && (
                          <Button size="sm" className="h-7 text-xs bg-green-600 hover:bg-green-700 gap-1">
                            <Send className="h-3 w-3" /> Pay
                          </Button>
                        )}
                        {c.paymentStatus === "Failed" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50">
                            Retry
                          </Button>
                        )}
                        <Button size="sm" variant="outline" className="h-7 text-xs">
                          <SlidersHorizontal className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground flex items-center justify-between">
          <span>{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
          {selected.size > 0 && <span className="text-[#0a2642] font-medium">{selected.size} selected</span>}
        </div>
      </div>
    </div>
  );
}
