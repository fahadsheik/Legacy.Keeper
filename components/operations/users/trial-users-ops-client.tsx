"use client";

import { useState, useMemo } from "react";
import { UserMgmtTabs } from "./user-mgmt-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import {
  Clock, AlertTriangle, TrendingUp, Download, Bell,
  CalendarClock, Megaphone, Search, ArrowUpDown,
  ChevronUp, ChevronDown, FileText, Users,
} from "lucide-react";

type ConversionProb = "High" | "Medium" | "Low";

interface TrialUser {
  id: string; name: string; email: string;
  trialExpiry: string;                    // ISO date
  daysLeft: number;                       // negative = expired
  conversionProbability: ConversionProb;
  conversionScore: number;                // 0–100
  engagementScore: number;
  documentsUploaded: number;
  nomineesAdded: number;
  featuresUsed: number;
  lastLogin: string;
  referralSource: string;
}

const CONV_ORDER: Record<ConversionProb, number> = { High: 3, Medium: 2, Low: 1 };

const USERS: TrialUser[] = [
  { id: "T001", name: "Vikram Singh",   email: "vikram@example.com",  trialExpiry: "2025-05-03", daysLeft: 4,  conversionProbability: "High",   conversionScore: 75, engagementScore: 88, documentsUploaded: 5, nomineesAdded: 2, featuresUsed: 7, lastLogin: "Today",      referralSource: "Affiliate" },
  { id: "T002", name: "Neha Sharma",    email: "neha@example.com",    trialExpiry: "2025-05-05", daysLeft: 6,  conversionProbability: "Medium",  conversionScore: 50, engagementScore: 62, documentsUploaded: 2, nomineesAdded: 1, featuresUsed: 4, lastLogin: "Yesterday",  referralSource: "Organic" },
  { id: "T003", name: "Priya Sharma",   email: "priya@example.com",   trialExpiry: "2025-04-30", daysLeft: 1,  conversionProbability: "High",   conversionScore: 82, engagementScore: 91, documentsUploaded: 6, nomineesAdded: 2, featuresUsed: 9, lastLogin: "Today",      referralSource: "Affiliate" },
  { id: "T004", name: "Rahul Verma",    email: "rahul@example.com",   trialExpiry: "2025-05-08", daysLeft: 9,  conversionProbability: "Medium",  conversionScore: 45, engagementScore: 55, documentsUploaded: 1, nomineesAdded: 0, featuresUsed: 3, lastLogin: "2 days ago", referralSource: "Organic" },
  { id: "T005", name: "Ananya Patel",   email: "ananya@example.com",  trialExpiry: "2025-04-29", daysLeft: 0,  conversionProbability: "Low",    conversionScore: 22, engagementScore: 28, documentsUploaded: 0, nomineesAdded: 0, featuresUsed: 1, lastLogin: "4 days ago", referralSource: "Paid Ads" },
  { id: "T006", name: "Aditya Joshi",   email: "aditya@example.com",  trialExpiry: "2025-05-02", daysLeft: 3,  conversionProbability: "High",   conversionScore: 68, engagementScore: 74, documentsUploaded: 3, nomineesAdded: 1, featuresUsed: 6, lastLogin: "Today",      referralSource: "Affiliate" },
  { id: "T007", name: "Meera Nair",     email: "meera@example.com",   trialExpiry: "2025-05-12", daysLeft: 13, conversionProbability: "Medium",  conversionScore: 38, engagementScore: 42, documentsUploaded: 1, nomineesAdded: 0, featuresUsed: 2, lastLogin: "3 days ago", referralSource: "Organic" },
  { id: "T008", name: "Rohan Das",      email: "rohan@example.com",   trialExpiry: "2025-04-28", daysLeft: -1, conversionProbability: "Low",    conversionScore: 15, engagementScore: 18, documentsUploaded: 0, nomineesAdded: 0, featuresUsed: 0, lastLogin: "6 days ago", referralSource: "Paid Ads" },
  { id: "T009", name: "Kavya Iyer",     email: "kavya@example.com",   trialExpiry: "2025-05-01", daysLeft: 2,  conversionProbability: "High",   conversionScore: 71, engagementScore: 80, documentsUploaded: 4, nomineesAdded: 2, featuresUsed: 8, lastLogin: "Today",      referralSource: "Affiliate" },
  { id: "T010", name: "Arjun Reddy",    email: "arjun@example.com",   trialExpiry: "2025-05-15", daysLeft: 16, conversionProbability: "Low",    conversionScore: 28, engagementScore: 32, documentsUploaded: 0, nomineesAdded: 0, featuresUsed: 1, lastLogin: "5 days ago", referralSource: "Organic" },
];

const expiryBuckets = [
  { label: "Expired",  count: USERS.filter(u => u.daysLeft < 0).length,              color: "#ef4444" },
  { label: "1–3 days", count: USERS.filter(u => u.daysLeft >= 0 && u.daysLeft <= 3).length, color: "#f97316" },
  { label: "4–7 days", count: USERS.filter(u => u.daysLeft >= 4 && u.daysLeft <= 7).length, color: "#f59e0b" },
  { label: ">7 days",  count: USERS.filter(u => u.daysLeft > 7).length,              color: "#22c55e" },
];

const convData = [
  { label: "High (>60%)",   count: USERS.filter(u => u.conversionProbability === "High").length },
  { label: "Medium (30–60%)",count: USERS.filter(u => u.conversionProbability === "Medium").length },
  { label: "Low (<30%)",    count: USERS.filter(u => u.conversionProbability === "Low").length },
];

type SortKey = "daysLeft" | "conversionScore" | "engagementScore" | "name";

const convConfig: Record<ConversionProb, string> = {
  High:   "bg-green-100 text-green-700",
  Medium: "bg-amber-100 text-amber-700",
  Low:    "bg-red-100 text-red-700",
};

function expiryBadge(days: number) {
  if (days < 0)  return <Badge className="text-xs border-0 bg-gray-100 text-gray-500">Expired</Badge>;
  if (days === 0) return <Badge className="text-xs border-0 bg-red-100 text-red-700">Expires today</Badge>;
  if (days <= 3) return <Badge className="text-xs border-0 bg-red-100 text-red-700">{days}d left</Badge>;
  if (days <= 7) return <Badge className="text-xs border-0 bg-amber-100 text-amber-700">{days}d left</Badge>;
  return <Badge className="text-xs border-0 bg-blue-50 text-blue-600">{days}d left</Badge>;
}

export function TrialUsersOpsClient() {
  const [sortKey, setSortKey] = useState<SortKey>("daysLeft");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filterDays, setFilterDays] = useState("all");
  const [filterFeature, setFilterFeature] = useState("all");
  const [filterConv, setFilterConv] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...USERS];
    if (filterDays !== "all") {
      if (filterDays === "1-3") list = list.filter(u => u.daysLeft >= 0 && u.daysLeft <= 3);
      else if (filterDays === "4-7") list = list.filter(u => u.daysLeft >= 4 && u.daysLeft <= 7);
      else if (filterDays === "7+") list = list.filter(u => u.daysLeft > 7);
      else if (filterDays === "expired") list = list.filter(u => u.daysLeft < 0);
    }
    if (filterFeature !== "all") {
      if (filterFeature === "docs") list = list.filter(u => u.documentsUploaded > 0);
      else if (filterFeature === "nominees") list = list.filter(u => u.nomineesAdded > 0);
    }
    if (filterConv !== "all") list = list.filter(u => u.conversionProbability === filterConv);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : sortKey === "conversionScore" ? a.conversionScore : sortKey === "engagementScore" ? a.engagementScore : a.daysLeft;
      const bv = sortKey === "name" ? b.name : sortKey === "conversionScore" ? b.conversionScore : sortKey === "engagementScore" ? b.engagementScore : b.daysLeft;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterDays, filterFeature, filterConv, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s);
  };
  const allSelected = filtered.length > 0 && filtered.every(u => selected.has(u.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map(u => u.id)));

  const activeTrials  = USERS.filter(u => u.daysLeft >= 0).length;
  const expiringSoon  = USERS.filter(u => u.daysLeft >= 0 && u.daysLeft <= 7).length;
  const highConv      = USERS.filter(u => u.conversionProbability === "High").length;
  const convRate      = Math.round((highConv / USERS.length) * 100);

  const handleExport = () => {
    const csv = [
      ["User ID","Name","Email","Trial Expiry","Days Left","Conv. Probability","Conv. Score","Engagement","Docs","Nominees","Features"],
      ...USERS.map(u => [u.id, u.name, u.email, u.trialExpiry, u.daysLeft, u.conversionProbability, u.conversionScore, u.engagementScore, u.documentsUploaded, u.nomineesAdded, u.featuresUsed]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "trial-users.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("asc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-40" />}
    </button>
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Monitor trial users and drive conversions</p>
      </div>

      <UserMgmtTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Active Trials",   value: activeTrials,  icon: Clock,         color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Expiring Soon",   value: expiringSoon,  icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50" },
          { label: "Conversion Rate", value: `${convRate}%`,icon: TrendingUp,    color: "text-green-600",  bg: "bg-green-50" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${k.bg}`}><Icon className={`h-5 w-5 ${k.color}`} /></div>
                <div>
                  <p className={`text-3xl font-bold ${k.color}`}>{k.value}</p>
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
          <Bell className="h-3.5 w-3.5" /> Send Trial Expiry Reminder
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <CalendarClock className="h-3.5 w-3.5" /> Extend Trial Period
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Megaphone className="h-3.5 w-3.5" /> Assign Conversion Campaign
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Trial Data
        </Button>
        {selected.size > 0 && (
          <span className="text-xs text-muted-foreground ml-2">{selected.size} selected</span>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Trial Expiry Breakdown</p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={expiryBuckets} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" name="Users" radius={[4, 4, 0, 0]}>
                  {expiryBuckets.map((entry, i) => (
                    <rect key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Conversion Probability Distribution</p>
            <div className="space-y-3 mt-4">
              {convData.map(c => (
                <div key={c.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{c.label}</span>
                    <span className="font-semibold">{c.count} users</span>
                  </div>
                  <Progress value={(c.count / USERS.length) * 100} className="h-3" />
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs font-semibold text-green-700">
                {highConv} high-probability users — prioritize for conversion campaigns
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name, email, or user ID…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {USERS.length} users</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Days Left", value: filterDays, set: setFilterDays,
              options: [["all","All"],["1-3","1–3 days"],["4-7","4–7 days"],["7+",">7 days"],["expired","Expired"]] },
            { label: "Feature Usage", value: filterFeature, set: setFilterFeature,
              options: [["all","All Features"],["docs","Document Uploads"],["nominees","Nominee Setup"]] },
            { label: "Conv. Probability", value: filterConv, set: setFilterConv,
              options: [["all","All"],["High","High (>60%)"],["Medium","Medium (30–60%)"],["Low","Low (<30%)"]] },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{f.label}:</span>
              <Select value={f.value} onValueChange={f.set}>
                <SelectTrigger className={`h-8 text-xs w-44 ${f.value !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
                <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 w-8"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" /></th>
              <th className="px-4 py-3 text-left font-semibold">User ID</th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Name" /></th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="daysLeft" label="Trial Expiry Date" /></th>
              <th className="px-4 py-3 text-left font-semibold">Feature Usage</th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="engagementScore" label="Engagement" /></th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="conversionScore" label="Conversion Probability" /></th>
              <th className="px-4 py-3 text-left font-semibold">Last Login</th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-12 text-center text-gray-400">No trial users match your filters.</td></tr>
            ) : filtered.map(u => (
              <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${selected.has(u.id) ? "bg-blue-50" : u.daysLeft <= 3 && u.daysLeft >= 0 ? "bg-red-50/30" : ""}`}>
                <td className="px-4 py-3"><input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleSelect(u.id)} className="rounded" /></td>
                <td className="px-4 py-3"><span className="font-mono text-xs font-semibold text-[#0a2642]">{u.id}</span></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">{u.name[0]}</div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground">
                      {new Date(u.trialExpiry).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    {expiryBadge(u.daysLeft)}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><FileText className="h-3 w-3" />{u.documentsUploaded}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{u.nomineesAdded}</span>
                    <span className="text-xs">{u.featuresUsed} features</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-1">
                    <span className={`text-sm font-bold ${u.engagementScore >= 70 ? "text-green-600" : u.engagementScore >= 40 ? "text-amber-600" : "text-red-600"}`}>
                      {u.engagementScore}%
                    </span>
                    <Progress value={u.engagementScore} className="h-1.5 w-20" />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    <Badge className={`text-xs border-0 ${convConfig[u.conversionProbability]}`}>
                      {u.conversionProbability} ({u.conversionScore}%)
                    </Badge>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{u.lastLogin}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                      <Bell className="h-3 w-3" /> Remind
                    </Button>
                    <Button size="sm" className="h-7 text-xs gap-1 bg-[#0a2642] hover:bg-[#0a2642]/90">
                      <Megaphone className="h-3 w-3" /> Convert
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground flex items-center justify-between">
          <span>Showing {filtered.length} of {USERS.length} trial users</span>
          {selected.size > 0 && <span className="text-[#0a2642] font-medium">{selected.size} selected</span>}
        </div>
      </div>
    </div>
  );
}
