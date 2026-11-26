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
  UserPlus, Users, TrendingUp, Network, Download, Mail,
  Megaphone, Search, ArrowUpDown, ChevronUp, ChevronDown,
  CheckCircle2, Clock, Circle,
} from "lucide-react";

type ReferralSource   = "Affiliate" | "Organic" | "Paid Ads";
type OnboardingStatus = "Completed" | "In Progress" | "Not Started";

interface NewUser {
  id: string; name: string; email: string; phone?: string;
  referralSource: ReferralSource; onboardingStatus: OnboardingStatus;
  signupDate: string; plan: "trial" | "paid";
  engagementScore: number;
  affiliateCode?: string; campaign?: string;
  featuresUsed: number; documentsUploaded: number;
}

const USERS: NewUser[] = [
  { id: "U001", name: "Priya Sharma",   email: "priya@example.com",   phone: "+91 98765 43210", referralSource: "Affiliate", onboardingStatus: "Completed",   signupDate: "2025-04-28", plan: "trial", engagementScore: 88, affiliateCode: "AFF-ROHAN", featuresUsed: 6, documentsUploaded: 4 },
  { id: "U002", name: "Rahul Verma",    email: "rahul@example.com",   phone: "+91 87654 32109", referralSource: "Organic",   onboardingStatus: "In Progress", signupDate: "2025-04-27", plan: "trial", engagementScore: 62, featuresUsed: 3, documentsUploaded: 1 },
  { id: "U003", name: "Ananya Patel",   email: "ananya@example.com",                            referralSource: "Paid Ads",  onboardingStatus: "Not Started", signupDate: "2025-04-27", plan: "trial", engagementScore: 20, campaign: "Google-Apr25", featuresUsed: 0, documentsUploaded: 0 },
  { id: "U004", name: "Vikram Singh",   email: "vikram@example.com",  phone: "+91 76543 21098", referralSource: "Affiliate", onboardingStatus: "Completed",   signupDate: "2025-04-26", plan: "paid",  engagementScore: 91, affiliateCode: "AFF-SNEHA", featuresUsed: 8, documentsUploaded: 6 },
  { id: "U005", name: "Meera Nair",     email: "meera@example.com",                             referralSource: "Organic",   onboardingStatus: "Completed",   signupDate: "2025-04-26", plan: "trial", engagementScore: 75, featuresUsed: 5, documentsUploaded: 3 },
  { id: "U006", name: "Aditya Joshi",   email: "aditya@example.com",  phone: "+91 65432 10987", referralSource: "Affiliate", onboardingStatus: "In Progress", signupDate: "2025-04-25", plan: "trial", engagementScore: 55, affiliateCode: "AFF-ROHAN", featuresUsed: 2, documentsUploaded: 1 },
  { id: "U007", name: "Kavya Iyer",     email: "kavya@example.com",                             referralSource: "Organic",   onboardingStatus: "Completed",   signupDate: "2025-04-25", plan: "paid",  engagementScore: 94, featuresUsed: 9, documentsUploaded: 7 },
  { id: "U008", name: "Rohan Das",      email: "rohan@example.com",   phone: "+91 54321 09876", referralSource: "Paid Ads",  onboardingStatus: "Not Started", signupDate: "2025-04-24", plan: "trial", engagementScore: 15, campaign: "Meta-Apr24", featuresUsed: 0, documentsUploaded: 0 },
  { id: "U009", name: "Sneha Kulkarni", email: "sneha@example.com",                             referralSource: "Affiliate", onboardingStatus: "Completed",   signupDate: "2025-04-24", plan: "paid",  engagementScore: 82, affiliateCode: "AFF-ROHIT", featuresUsed: 7, documentsUploaded: 5 },
  { id: "U010", name: "Arjun Reddy",    email: "arjun@example.com",   phone: "+91 43210 98765", referralSource: "Organic",   onboardingStatus: "In Progress", signupDate: "2025-04-23", plan: "trial", engagementScore: 48, featuresUsed: 2, documentsUploaded: 1 },
];

const dailySignups = [
  { day: "Apr 22", affiliate: 3, organic: 5, paid_ads: 2 },
  { day: "Apr 23", affiliate: 4, organic: 7, paid_ads: 3 },
  { day: "Apr 24", affiliate: 6, organic: 4, paid_ads: 3 },
  { day: "Apr 25", affiliate: 5, organic: 8, paid_ads: 2 },
  { day: "Apr 26", affiliate: 7, organic: 6, paid_ads: 4 },
  { day: "Apr 27", affiliate: 8, organic: 9, paid_ads: 3 },
  { day: "Apr 28", affiliate: 10, organic: 7, paid_ads: 5 },
];

type SortKey = "name" | "signupDate" | "referralSource" | "engagementScore";

const sourceConfig: Record<ReferralSource, string> = {
  "Affiliate": "bg-orange-100 text-orange-700",
  "Organic":   "bg-green-100 text-green-700",
  "Paid Ads":  "bg-blue-100 text-blue-700",
};

const onboardingConfig: Record<OnboardingStatus, { badge: string; icon: React.ElementType }> = {
  "Completed":   { badge: "bg-green-100 text-green-700",  icon: CheckCircle2 },
  "In Progress": { badge: "bg-amber-100 text-amber-700",  icon: Clock },
  "Not Started": { badge: "bg-gray-100 text-gray-600",    icon: Circle },
};

function engagementColor(score: number) {
  if (score >= 75) return "text-green-600";
  if (score >= 45) return "text-amber-600";
  return "text-red-600";
}

export function NewUsersClient() {
  const [sortKey, setSortKey] = useState<SortKey>("signupDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterSource, setFilterSource] = useState("all");
  const [filterOnboarding, setFilterOnboarding] = useState("all");
  const [filterDate, setFilterDate] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...USERS];
    if (filterSource !== "all") list = list.filter(u => u.referralSource === filterSource);
    if (filterOnboarding !== "all") list = list.filter(u => u.onboardingStatus === filterOnboarding);
    if (filterDate !== "all") {
      const days = filterDate === "7d" ? 7 : 30;
      const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - days);
      list = list.filter(u => new Date(u.signupDate) >= cutoff);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterSource, filterOnboarding, filterDate, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s);
  };
  const allSelected = filtered.length > 0 && filtered.every(u => selected.has(u.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map(u => u.id)));

  const avgEngagement = Math.round(USERS.reduce((s, u) => s + u.engagementScore, 0) / USERS.length);
  const topSource = "Affiliate";
  const paidConverts = USERS.filter(u => u.plan === "paid").length;

  const handleExport = () => {
    const csv = [
      ["User ID","Name","Email","Referral Source","Onboarding Status","Sign-up Date","Plan","Engagement Score"],
      ...filtered.map(u => [u.id, u.name, u.email, u.referralSource, u.onboardingStatus, u.signupDate, u.plan, u.engagementScore]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "new-users.csv"; a.click();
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
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage new users, trials, and conversion tracking</p>
      </div>

      <UserMgmtTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total New Users",  value: USERS.length,       icon: UserPlus,  color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Avg Engagement",   value: `${avgEngagement}%`,icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Top Source",       value: topSource,          icon: Network,   color: "text-orange-600", bg: "bg-orange-50" },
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
          <Mail className="h-3.5 w-3.5" /> Send Welcome Email
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Megaphone className="h-3.5 w-3.5" /> Assign Onboarding Campaign
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export User Data
        </Button>
        {selected.size > 0 && (
          <span className="text-xs text-muted-foreground ml-2">{selected.size} selected</span>
        )}
      </div>

      {/* Chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3">Daily Sign-ups by Referral Source (Last 7 Days)</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={dailySignups} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="affiliate" name="Affiliate" fill="#f97316" radius={[3, 3, 0, 0]} />
              <Bar dataKey="organic"   name="Organic"   fill="#22c55e" radius={[3, 3, 0, 0]} />
              <Bar dataKey="paid_ads"  name="Paid Ads"  fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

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
            { label: "Referral Source", value: filterSource, set: setFilterSource,
              options: [["all","All Sources"],["Affiliate","Affiliate"],["Organic","Organic"],["Paid Ads","Paid Ads"]] },
            { label: "Onboarding Status", value: filterOnboarding, set: setFilterOnboarding,
              options: [["all","All Status"],["Completed","Completed"],["In Progress","In Progress"],["Not Started","Not Started"]] },
            { label: "Sign-up Date", value: filterDate, set: setFilterDate,
              options: [["all","All Time"],["7d","Last 7 days"],["30d","Last 30 days"]] },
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
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 w-8"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" /></th>
              <th className="px-4 py-3 text-left font-semibold">User ID</th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Name" /></th>
              <th className="px-4 py-3 text-left font-semibold">Email</th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="referralSource" label="Referral Source" /></th>
              <th className="px-4 py-3 text-left font-semibold">Onboarding Status</th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="engagementScore" label="Engagement" /></th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="signupDate" label="Sign-up Date" /></th>
              <th className="px-4 py-3 text-left font-semibold">Plan</th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-400">No users match your filters.</td></tr>
            ) : filtered.map(u => {
              const oCfg = onboardingConfig[u.onboardingStatus];
              const OIcon = oCfg.icon;
              return (
                <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${selected.has(u.id) ? "bg-blue-50" : ""}`}>
                  <td className="px-4 py-3"><input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleSelect(u.id)} className="rounded" /></td>
                  <td className="px-4 py-3"><span className="font-mono text-xs font-semibold text-[#0a2642]">{u.id}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">{u.name[0]}</div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{u.name}</p>
                        {u.phone && <p className="text-xs text-muted-foreground">{u.phone}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700">{u.email}</td>
                  <td className="px-4 py-3">
                    <div className="space-y-0.5">
                      <Badge className={`text-xs border-0 ${sourceConfig[u.referralSource]}`}>{u.referralSource}</Badge>
                      {u.affiliateCode && <p className="text-xs text-muted-foreground">{u.affiliateCode}</p>}
                      {u.campaign && <p className="text-xs text-muted-foreground">{u.campaign}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 flex items-center gap-1 w-fit ${oCfg.badge}`}>
                      <OIcon className="h-3 w-3" />{u.onboardingStatus}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-0.5">{u.featuresUsed} features · {u.documentsUploaded} docs</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <span className={`text-sm font-bold ${engagementColor(u.engagementScore)}`}>{u.engagementScore}%</span>
                      <Progress value={u.engagementScore} className="h-1.5 w-20" />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(u.signupDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 capitalize ${u.plan === "paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{u.plan}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                        <Mail className="h-3 w-3" /> Email
                      </Button>
                      <Button size="sm" className="h-7 text-xs gap-1 bg-[#0a2642] hover:bg-[#0a2642]/90">
                        <Megaphone className="h-3 w-3" /> Campaign
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground flex items-center justify-between">
          <span>Showing {filtered.length} of {USERS.length} users</span>
          {selected.size > 0 && <span className="text-[#0a2642] font-medium">{selected.size} selected</span>}
        </div>
      </div>
    </div>
  );
}
