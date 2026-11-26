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
  Network, TrendingUp, IndianRupee, UserPlus, Download,
  Search, ArrowUpDown, ChevronUp, ChevronDown, Eye,
  Trophy, CheckCircle2, XCircle, Clock, Mail, Phone,
} from "lucide-react";

type AffiliateStatus = "Active" | "Pending" | "Suspended";
type AffiliateTier   = "Gold" | "Silver" | "Bronze";

interface Affiliate {
  id: string; name: string; email: string; phone?: string;
  referralCode: string; tier: AffiliateTier; status: AffiliateStatus;
  totalSignups: number; conversions: number; conversionRate: number;
  commissionEarned: number; pendingCommission: number;
  joinedDate: string; lastActive: string;
  paymentMethod: string; notes?: string;
}

const AFFILIATES: Affiliate[] = [
  { id: "A001", name: "Priya Sharma",   email: "priya@example.com",   phone: "+91 98765 43210", referralCode: "AFF-PRIYA",  tier: "Gold",   status: "Active",    totalSignups: 28, conversions: 9,  conversionRate: 32.1, commissionEarned: 9000,  pendingCommission: 2000, joinedDate: "2024-10-01", lastActive: "2025-04-28", paymentMethod: "UPI" },
  { id: "A002", name: "Rahul Verma",    email: "rahul@example.com",   phone: "+91 87654 32109", referralCode: "AFF-RAHUL",  tier: "Gold",   status: "Active",    totalSignups: 23, conversions: 7,  conversionRate: 28.7, commissionEarned: 7000,  pendingCommission: 1500, joinedDate: "2024-11-15", lastActive: "2025-04-27", paymentMethod: "Bank Transfer" },
  { id: "A003", name: "Ananya Patel",   email: "ananya@example.com",                            referralCode: "AFF-ANANYA", tier: "Silver", status: "Active",    totalSignups: 18, conversions: 5,  conversionRate: 27.8, commissionEarned: 5000,  pendingCommission: 1000, joinedDate: "2024-12-01", lastActive: "2025-04-26", paymentMethod: "UPI" },
  { id: "A004", name: "Vikram Singh",   email: "vikram@example.com",  phone: "+91 76543 21098", referralCode: "AFF-VIKRAM", tier: "Silver", status: "Active",    totalSignups: 15, conversions: 4,  conversionRate: 26.7, commissionEarned: 4000,  pendingCommission: 800,  joinedDate: "2025-01-10", lastActive: "2025-04-25", paymentMethod: "UPI" },
  { id: "A005", name: "Meera Nair",     email: "meera@example.com",                             referralCode: "AFF-MEERA",  tier: "Bronze", status: "Active",    totalSignups: 11, conversions: 3,  conversionRate: 27.3, commissionEarned: 3000,  pendingCommission: 500,  joinedDate: "2025-01-20", lastActive: "2025-04-24", paymentMethod: "Bank Transfer" },
  { id: "A006", name: "Aditya Joshi",   email: "aditya@example.com",  phone: "+91 65432 10987", referralCode: "AFF-ADITYA", tier: "Bronze", status: "Active",    totalSignups: 9,  conversions: 2,  conversionRate: 22.2, commissionEarned: 2000,  pendingCommission: 400,  joinedDate: "2025-02-05", lastActive: "2025-04-22", paymentMethod: "UPI" },
  { id: "A007", name: "Kavya Iyer",     email: "kavya@example.com",                             referralCode: "AFF-KAVYA",  tier: "Bronze", status: "Pending",   totalSignups: 4,  conversions: 0,  conversionRate: 0,    commissionEarned: 0,     pendingCommission: 0,    joinedDate: "2025-03-15", lastActive: "2025-04-20", paymentMethod: "UPI",           notes: "Application under review" },
  { id: "A008", name: "Rohan Das",      email: "rohan@example.com",   phone: "+91 54321 09876", referralCode: "AFF-ROHAN",  tier: "Bronze", status: "Suspended", totalSignups: 7,  conversions: 1,  conversionRate: 14.3, commissionEarned: 1000,  pendingCommission: 0,    joinedDate: "2024-12-20", lastActive: "2025-03-10", paymentMethod: "Bank Transfer", notes: "Suspended for policy violation" },
  { id: "A009", name: "Sneha Kulkarni", email: "sneha@example.com",                             referralCode: "AFF-SNEHA",  tier: "Silver", status: "Active",    totalSignups: 14, conversions: 4,  conversionRate: 28.6, commissionEarned: 4000,  pendingCommission: 900,  joinedDate: "2025-01-05", lastActive: "2025-04-26", paymentMethod: "UPI" },
  { id: "A010", name: "Arjun Reddy",    email: "arjun@example.com",   phone: "+91 43210 98765", referralCode: "AFF-ARJUN",  tier: "Bronze", status: "Pending",   totalSignups: 2,  conversions: 0,  conversionRate: 0,    commissionEarned: 0,     pendingCommission: 0,    joinedDate: "2025-04-01", lastActive: "2025-04-18", paymentMethod: "UPI",           notes: "New application" },
];

type SortKey = "totalSignups" | "conversionRate" | "commissionEarned" | "name";

const tierConfig: Record<AffiliateTier, string> = {
  Gold:   "bg-amber-100 text-amber-700",
  Silver: "bg-gray-100 text-gray-700",
  Bronze: "bg-orange-100 text-orange-700",
};

const statusConfig: Record<AffiliateStatus, { badge: string; icon: React.ElementType }> = {
  Active:    { badge: "bg-green-100 text-green-700",  icon: CheckCircle2 },
  Pending:   { badge: "bg-blue-100 text-blue-700",    icon: Clock },
  Suspended: { badge: "bg-red-100 text-red-700",      icon: XCircle },
};

export function AffiliateDirectoryClient() {
  const [sortKey, setSortKey] = useState<SortKey>("totalSignups");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterTier, setFilterTier] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...AFFILIATES];
    if (filterStatus !== "all") list = list.filter(a => a.status === filterStatus);
    if (filterTier !== "all") list = list.filter(a => a.tier === filterTier);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(a => a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.referralCode.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : a[sortKey];
      const bv = sortKey === "name" ? b.name : b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterStatus, filterTier, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s);
  };
  const allSelected = filtered.length > 0 && filtered.every(a => selected.has(a.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map(a => a.id)));

  const totalAffiliates = AFFILIATES.length;
  const activeAffiliates = AFFILIATES.filter(a => a.status === "Active").length;
  const topPerformer = [...AFFILIATES].sort((a, b) => b.totalSignups - a.totalSignups)[0];
  const avgConvRate = (AFFILIATES.filter(a => a.status === "Active").reduce((s, a) => s + a.conversionRate, 0) / activeAffiliates).toFixed(1);

  const handleExport = () => {
    const csv = [
      ["Affiliate ID","Name","Email","Referral Code","Tier","Status","Total Sign-ups","Conversions","Conv. Rate %","Commission Earned","Pending Commission","Payment Method"],
      ...AFFILIATES.map(a => [a.id, a.name, a.email, a.referralCode, a.tier, a.status, a.totalSignups, a.conversions, a.conversionRate, a.commissionEarned, a.pendingCommission, a.paymentMethod]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "affiliate-directory.csv"; a.click();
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
        <p className="text-sm text-gray-500 mt-0.5">Manage affiliates, referral codes, commissions, and marketing materials</p>
      </div>

      <AffiliateTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Affiliates",  value: totalAffiliates,              icon: Network,    color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Active",            value: activeAffiliates,             icon: TrendingUp, color: "text-green-600",  bg: "bg-green-50" },
          { label: "Avg Conv. Rate",    value: `${avgConvRate}%`,            icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Top Performer",     value: topPerformer.name.split(" ")[0], icon: Trophy, color: "text-amber-600",  bg: "bg-amber-50" },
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
          <UserPlus className="h-3.5 w-3.5" /> Add New Affiliate
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <CheckCircle2 className="h-3.5 w-3.5" /> Approve Application
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs text-red-600 border-red-200 hover:bg-red-50">
          <XCircle className="h-3.5 w-3.5" /> Deactivate Affiliate
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Affiliate Data
        </Button>
        {selected.size > 0 && (
          <span className="text-xs text-muted-foreground ml-2">{selected.size} selected</span>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name, email, ID, or referral code…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
              <SelectTrigger className="h-8 text-xs w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="totalSignups">Total Sign-ups (High–Low)</SelectItem>
                <SelectItem value="conversionRate">Conversion Rate (High–Low)</SelectItem>
                <SelectItem value="commissionEarned">Commission Earned (High–Low)</SelectItem>
                <SelectItem value="name">Name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {AFFILIATES.length}</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Status", value: filterStatus, set: setFilterStatus,
              options: [["all","All Status"],["Active","Active"],["Pending","Pending"],["Suspended","Suspended"]] },
            { label: "Tier", value: filterTier, set: setFilterTier,
              options: [["all","All Tiers"],["Gold","Gold"],["Silver","Silver"],["Bronze","Bronze"]] },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{f.label}:</span>
              <Select value={f.value} onValueChange={f.set}>
                <SelectTrigger className={`h-8 text-xs w-36 ${f.value !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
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
                <th className="px-4 py-3 text-left font-semibold">Referral Code</th>
                <th className="px-4 py-3 text-left font-semibold">Tier</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="totalSignups" label="Total Sign-ups" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="conversionRate" label="Conv. Rate (%)" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="commissionEarned" label="Commission" /></th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-400">No affiliates match your filters.</td></tr>
              ) : filtered.map((a, idx) => {
                const sCfg = statusConfig[a.status];
                const SIcon = sCfg.icon;
                const isTop = a.id === topPerformer.id && filterStatus === "all" && filterTier === "all" && !search;
                return (
                  <tr key={a.id} className={`hover:bg-gray-50 transition-colors ${selected.has(a.id) ? "bg-blue-50" : ""}`}>
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.has(a.id)} onChange={() => toggleSelect(a.id)} className="rounded" /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {isTop && <Trophy className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                        <span className="font-mono text-xs font-semibold text-[#0a2642]">{a.id}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">{a.name[0]}</div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{a.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{a.email}</span>
                          </div>
                          {a.phone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{a.phone}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 px-2 py-0.5 rounded font-mono">{a.referralCode}</code>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-xs border-0 ${tierConfig[a.tier]}`}>{a.tier}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-gray-900">{a.totalSignups}</span>
                        <Progress value={(a.totalSignups / 30) * 100} className="h-1.5 w-20" />
                        <p className="text-xs text-muted-foreground">{a.conversions} converted</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${a.conversionRate >= 28 ? "text-green-600" : a.conversionRate >= 20 ? "text-amber-600" : "text-red-600"}`}>
                        {a.conversionRate > 0 ? `${a.conversionRate}%` : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-bold text-gray-900">₹{a.commissionEarned.toLocaleString("en-IN")}</p>
                        {a.pendingCommission > 0 && (
                          <p className="text-xs text-amber-600">₹{a.pendingCommission.toLocaleString("en-IN")} pending</p>
                        )}
                        <p className="text-xs text-muted-foreground">{a.paymentMethod}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <Badge className={`text-xs border-0 flex items-center gap-1 w-fit ${sCfg.badge}`}>
                          <SIcon className="h-3 w-3" />{a.status}
                        </Badge>
                        {a.notes && <p className="text-xs text-muted-foreground">{a.notes}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" className="h-7 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1">
                          <Eye className="h-3 w-3" /> View
                        </Button>
                        {a.status === "Pending" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-green-600 border-green-200 hover:bg-green-50">
                            <CheckCircle2 className="h-3 w-3" /> Approve
                          </Button>
                        )}
                        {a.status === "Active" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs">Pay</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground flex items-center justify-between">
          <span>{filtered.length} affiliate{filtered.length !== 1 ? "s" : ""}</span>
          {selected.size > 0 && <span className="text-[#0a2642] font-medium">{selected.size} selected</span>}
        </div>
      </div>
    </div>
  );
}
