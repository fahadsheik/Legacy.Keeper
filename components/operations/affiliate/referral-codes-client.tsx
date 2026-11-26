"use client";

import { useState, useMemo } from "react";
import { AffiliateTabs } from "./affiliate-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  QrCode, TrendingUp, Activity, Trophy, Download, Plus,
  Search, ArrowUpDown, ChevronUp, ChevronDown, Copy, Check,
  Eye, XCircle, BarChart2,
} from "lucide-react";

type CodeStatus = "Active" | "Expired" | "Pending";

interface ReferralCode {
  id: string; code: string; assignedTo: string; affiliateId: string;
  status: CodeStatus; signups: number; conversions: number;
  conversionRate: number; commissionGenerated: number;
  createdDate: string; expiryDate: string | null;
  discountOffered: string; usageLimit: number | null; usageCount: number;
}

const CODES: ReferralCode[] = [
  { id: "rc01", code: "PRIYA25",   assignedTo: "Priya Sharma",   affiliateId: "A001", status: "Active",  signups: 28, conversions: 9,  conversionRate: 32.1, commissionGenerated: 9000,  createdDate: "2024-10-01", expiryDate: null,         discountOffered: "25% off",  usageLimit: null, usageCount: 28 },
  { id: "rc02", code: "RAHUL50",   assignedTo: "Rahul Verma",    affiliateId: "A002", status: "Active",  signups: 23, conversions: 7,  conversionRate: 28.7, commissionGenerated: 7000,  createdDate: "2024-11-15", expiryDate: null,         discountOffered: "₹50 off",  usageLimit: 50,   usageCount: 23 },
  { id: "rc03", code: "ANANYA20",  assignedTo: "Ananya Patel",   affiliateId: "A003", status: "Active",  signups: 18, conversions: 5,  conversionRate: 27.8, commissionGenerated: 5000,  createdDate: "2024-12-01", expiryDate: null,         discountOffered: "20% off",  usageLimit: 30,   usageCount: 18 },
  { id: "rc04", code: "VIKRAM15",  assignedTo: "Vikram Singh",   affiliateId: "A004", status: "Active",  signups: 15, conversions: 4,  conversionRate: 26.7, commissionGenerated: 4000,  createdDate: "2025-01-10", expiryDate: "2025-07-10", discountOffered: "15% off",  usageLimit: 25,   usageCount: 15 },
  { id: "rc05", code: "MEERA10",   assignedTo: "Meera Nair",     affiliateId: "A005", status: "Active",  signups: 11, conversions: 3,  conversionRate: 27.3, commissionGenerated: 3000,  createdDate: "2025-01-20", expiryDate: "2025-07-20", discountOffered: "10% off",  usageLimit: 20,   usageCount: 11 },
  { id: "rc06", code: "ADITYA10",  assignedTo: "Aditya Joshi",   affiliateId: "A006", status: "Active",  signups: 9,  conversions: 2,  conversionRate: 22.2, commissionGenerated: 2000,  createdDate: "2025-02-05", expiryDate: "2025-08-05", discountOffered: "10% off",  usageLimit: 15,   usageCount: 9 },
  { id: "rc07", code: "KAVYA5",    assignedTo: "Kavya Iyer",     affiliateId: "A007", status: "Pending", signups: 0,  conversions: 0,  conversionRate: 0,    commissionGenerated: 0,     createdDate: "2025-03-15", expiryDate: "2025-09-15", discountOffered: "5% off",   usageLimit: 10,   usageCount: 0 },
  { id: "rc08", code: "SNEHA20",   assignedTo: "Sneha Kulkarni", affiliateId: "A009", status: "Active",  signups: 14, conversions: 4,  conversionRate: 28.6, commissionGenerated: 4000,  createdDate: "2025-01-05", expiryDate: null,         discountOffered: "20% off",  usageLimit: 25,   usageCount: 14 },
  { id: "rc09", code: "ARJUN5",    assignedTo: "Arjun Reddy",    affiliateId: "A010", status: "Pending", signups: 0,  conversions: 0,  conversionRate: 0,    commissionGenerated: 0,     createdDate: "2025-04-01", expiryDate: "2025-10-01", discountOffered: "5% off",   usageLimit: 10,   usageCount: 0 },
  { id: "rc10", code: "ROHAN-OLD", assignedTo: "Rohan Das",      affiliateId: "A008", status: "Expired", signups: 7,  conversions: 1,  conversionRate: 14.3, commissionGenerated: 1000,  createdDate: "2024-12-20", expiryDate: "2025-03-20", discountOffered: "10% off",  usageLimit: 15,   usageCount: 7 },
];

const topCodesChart = [...CODES]
  .filter(c => c.signups > 0)
  .sort((a, b) => b.signups - a.signups)
  .slice(0, 6)
  .map(c => ({ code: c.code, signups: c.signups, conversions: c.conversions }));

type SortKey = "signups" | "conversionRate" | "code";

const statusConfig: Record<CodeStatus, string> = {
  Active:  "bg-green-100 text-green-700",
  Expired: "bg-gray-100 text-gray-600",
  Pending: "bg-blue-100 text-blue-700",
};

export function ReferralCodesClient() {
  const [sortKey, setSortKey] = useState<SortKey>("signups");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...CODES];
    if (filterStatus !== "all") list = list.filter(c => c.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c => c.code.toLowerCase().includes(q) || c.assignedTo.toLowerCase().includes(q) || c.affiliateId.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "code" ? a.code : a[sortKey];
      const bv = sortKey === "code" ? b.code : b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterStatus, search, sortKey, sortDir]);

  const codesIssued = CODES.length;
  const activeCodes = CODES.filter(c => c.status === "Active").length;
  const topCode = [...CODES].sort((a, b) => b.signups - a.signups)[0];

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExport = () => {
    const csv = [
      ["Code","Assigned To","Affiliate ID","Status","Sign-ups","Conversions","Conv. Rate %","Commission Generated","Discount","Usage Limit","Usage Count","Created","Expiry"],
      ...CODES.map(c => [c.code, c.assignedTo, c.affiliateId, c.status, c.signups, c.conversions, c.conversionRate, c.commissionGenerated, c.discountOffered, c.usageLimit ?? "Unlimited", c.usageCount, c.createdDate, c.expiryDate ?? "No expiry"]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "referral-codes.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-40" />}
    </button>
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Affiliate Program</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage referral codes, track usage, and monitor performance</p>
      </div>

      <AffiliateTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Codes Issued",  value: codesIssued,              icon: QrCode,    color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Active Codes",  value: activeCodes,              icon: Activity,  color: "text-green-600",  bg: "bg-green-50" },
          { label: "Top Code",      value: topCode.code,             icon: Trophy,    color: "text-amber-600",  bg: "bg-amber-50" },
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
          <Plus className="h-3.5 w-3.5" /> Generate New Code
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <BarChart2 className="h-3.5 w-3.5" /> Track Code Usage
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs text-red-600 border-red-200 hover:bg-red-50">
          <XCircle className="h-3.5 w-3.5" /> Deactivate Code
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Referral Data
        </Button>
      </div>

      {/* Chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3">Top Performing Codes — Sign-ups vs Conversions</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={topCodesChart} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="code" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="signups"     name="Sign-ups"    fill="#6366f1" radius={[3, 3, 0, 0]} />
              <Bar dataKey="conversions" name="Conversions" fill="#22c55e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by code, affiliate name, or ID…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
              <SelectTrigger className="h-8 text-xs w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="signups">Sign-ups Generated (High–Low)</SelectItem>
                <SelectItem value="conversionRate">Conversion Rate (High–Low)</SelectItem>
                <SelectItem value="code">Code (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Status:</span>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className={`h-8 text-xs w-36 ${filterStatus !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Expired">Expired</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {CODES.length}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="code" label="Code" /></th>
                <th className="px-4 py-3 text-left font-semibold">Assigned To</th>
                <th className="px-4 py-3 text-left font-semibold">Discount</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="signups" label="Sign-ups" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="conversionRate" label="Conv. Rate (%)" /></th>
                <th className="px-4 py-3 text-left font-semibold">Commission</th>
                <th className="px-4 py-3 text-left font-semibold">Usage</th>
                <th className="px-4 py-3 text-left font-semibold">Expiry</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-400">No codes match your filters.</td></tr>
              ) : filtered.map(c => {
                const isTop = c.id === topCode.id;
                const usagePct = c.usageLimit ? (c.usageCount / c.usageLimit) * 100 : null;
                return (
                  <tr key={c.id} className={`hover:bg-gray-50 transition-colors ${c.status === "Expired" ? "opacity-60" : ""}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {isTop && <Trophy className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                        <code className="text-sm font-bold font-mono text-[#0a2642] bg-gray-100 px-2 py-0.5 rounded">
                          {c.code}
                        </code>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">
                          {c.assignedTo[0]}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-900">{c.assignedTo}</p>
                          <p className="text-xs text-muted-foreground font-mono">{c.affiliateId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className="text-xs border-0 bg-indigo-100 text-indigo-700">{c.discountOffered}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-gray-900">{c.signups}</span>
                        <Progress value={(c.signups / 30) * 100} className="h-1.5 w-16" />
                        <p className="text-xs text-muted-foreground">{c.conversions} converted</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${c.conversionRate >= 28 ? "text-green-600" : c.conversionRate >= 20 ? "text-amber-600" : c.conversionRate > 0 ? "text-red-600" : "text-muted-foreground"}`}>
                        {c.conversionRate > 0 ? `${c.conversionRate}%` : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-gray-900">
                        {c.commissionGenerated > 0 ? `₹${c.commissionGenerated.toLocaleString("en-IN")}` : "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {c.usageLimit ? (
                        <div className="space-y-1">
                          <span className="text-xs font-medium">{c.usageCount} / {c.usageLimit}</span>
                          <Progress value={usagePct!} className={`h-1.5 w-16 ${usagePct! >= 90 ? "[&>div]:bg-red-500" : usagePct! >= 70 ? "[&>div]:bg-amber-500" : ""}`} />
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">{c.usageCount} uses · Unlimited</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {c.expiryDate
                        ? new Date(c.expiryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                        : <span className="text-green-600 font-medium">No expiry</span>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-xs border-0 ${statusConfig[c.status]}`}>{c.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                          onClick={() => handleCopy(c.id, c.code)}>
                          {copiedId === c.id ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                        </Button>
                        <Button size="sm" className="h-7 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1">
                          <Eye className="h-3 w-3" /> View
                        </Button>
                        {c.status === "Active" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50">
                            <XCircle className="h-3 w-3" />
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
          {filtered.length} referral code{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
