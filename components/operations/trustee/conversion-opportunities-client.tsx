"use client";

import { useState, useMemo } from "react";
import { TrusteeTabs } from "./trustee-tabs";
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
  UserCheck, TrendingUp, Calendar, Download, Mail,
  Megaphone, Search, ArrowUpDown, ChevronUp, ChevronDown,
  CheckCircle2, Clock, Circle, Shield, Users,
} from "lucide-react";

type Relationship   = "Spouse" | "Child" | "Parent" | "Sibling" | "Other";
type Verification   = "Verified" | "Pending" | "Not Started";
type ConversionProb = "High" | "Medium" | "Low";

interface TrusteeOpportunity {
  id: string; name: string; email: string; phone?: string;
  relationship: Relationship; age: number;
  verification: Verification; conversionProbability: ConversionProb;
  conversionScore: number;
  accountHolder: string; accountHolderPlan: string;
  lastContact: string; engagementScore: number;
  nomineeStatus: "Active" | "Pending" | "None";
  tags: string[];
}

const CONV_ORDER: Record<ConversionProb, number> = { High: 3, Medium: 2, Low: 1 };

const DATA: TrusteeOpportunity[] = [
  { id: "T001", name: "Priya Sharma",   email: "priya@example.com",   phone: "+91 98765 43210", relationship: "Spouse",  age: 35, verification: "Verified",     conversionProbability: "High",   conversionScore: 75, accountHolder: "Ramesh Sharma",  accountHolderPlan: "Paid",  lastContact: "2025-04-25", engagementScore: 82, nomineeStatus: "Active",  tags: ["high-value", "verified"] },
  { id: "T002", name: "Rahul Verma",    email: "rahul@example.com",                             relationship: "Child",   age: 25, verification: "Not Started",  conversionProbability: "Medium", conversionScore: 50, accountHolder: "Sunil Verma",    accountHolderPlan: "Trial", lastContact: "2025-04-20", engagementScore: 55, nomineeStatus: "Pending", tags: ["trial-holder"] },
  { id: "T003", name: "Ananya Patel",   email: "ananya@example.com",  phone: "+91 87654 32109", relationship: "Spouse",  age: 38, verification: "Verified",     conversionProbability: "High",   conversionScore: 82, accountHolder: "Kiran Patel",    accountHolderPlan: "Paid",  lastContact: "2025-04-28", engagementScore: 90, nomineeStatus: "Active",  tags: ["high-value", "verified", "engaged"] },
  { id: "T004", name: "Vikram Singh",   email: "vikram@example.com",  phone: "+91 76543 21098", relationship: "Sibling", age: 32, verification: "Pending",      conversionProbability: "Medium", conversionScore: 45, accountHolder: "Arjun Singh",    accountHolderPlan: "Paid",  lastContact: "2025-04-15", engagementScore: 48, nomineeStatus: "Active",  tags: ["pending-verification"] },
  { id: "T005", name: "Meera Nair",     email: "meera@example.com",                             relationship: "Child",   age: 22, verification: "Not Started",  conversionProbability: "Low",    conversionScore: 25, accountHolder: "Rajan Nair",     accountHolderPlan: "Trial", lastContact: "2025-04-10", engagementScore: 28, nomineeStatus: "None",    tags: ["low-engagement"] },
  { id: "T006", name: "Aditya Joshi",   email: "aditya@example.com",  phone: "+91 65432 10987", relationship: "Parent",  age: 58, verification: "Verified",     conversionProbability: "High",   conversionScore: 68, accountHolder: "Kavya Joshi",    accountHolderPlan: "Paid",  lastContact: "2025-04-22", engagementScore: 72, nomineeStatus: "Active",  tags: ["verified", "senior"] },
  { id: "T007", name: "Sneha Kulkarni", email: "sneha@example.com",                             relationship: "Spouse",  age: 34, verification: "Pending",      conversionProbability: "Medium", conversionScore: 55, accountHolder: "Rohit Kulkarni", accountHolderPlan: "Paid",  lastContact: "2025-04-18", engagementScore: 60, nomineeStatus: "Active",  tags: ["pending-verification"] },
  { id: "T008", name: "Arjun Reddy",    email: "arjun@example.com",   phone: "+91 54321 09876", relationship: "Child",   age: 28, verification: "Verified",     conversionProbability: "High",   conversionScore: 71, accountHolder: "Deepak Reddy",   accountHolderPlan: "Paid",  lastContact: "2025-04-26", engagementScore: 78, nomineeStatus: "Active",  tags: ["verified", "high-value"] },
  { id: "T009", name: "Divya Sharma",   email: "divya@example.com",                             relationship: "Other",   age: 42, verification: "Not Started",  conversionProbability: "Low",    conversionScore: 18, accountHolder: "Suresh Sharma",  accountHolderPlan: "Trial", lastContact: "2025-03-30", engagementScore: 20, nomineeStatus: "None",    tags: ["inactive"] },
  { id: "T010", name: "Rohan Das",      email: "rohan@example.com",   phone: "+91 43210 98765", relationship: "Sibling", age: 30, verification: "Verified",     conversionProbability: "Medium", conversionScore: 48, accountHolder: "Priya Das",      accountHolderPlan: "Paid",  lastContact: "2025-04-12", engagementScore: 52, nomineeStatus: "Active",  tags: ["verified"] },
];

const byRelationship = ["Spouse","Child","Parent","Sibling","Other"].map(r => ({
  relationship: r,
  count: DATA.filter(d => d.relationship === r).length,
  high: DATA.filter(d => d.relationship === r && d.conversionProbability === "High").length,
}));

type SortKey = "conversionScore" | "verification" | "age" | "name";

const convConfig: Record<ConversionProb, string> = {
  High:   "bg-green-100 text-green-700",
  Medium: "bg-amber-100 text-amber-700",
  Low:    "bg-red-100 text-red-700",
};

const verificationConfig: Record<Verification, { badge: string; icon: React.ElementType }> = {
  "Verified":     { badge: "bg-green-100 text-green-700",  icon: CheckCircle2 },
  "Pending":      { badge: "bg-amber-100 text-amber-700",  icon: Clock },
  "Not Started":  { badge: "bg-gray-100 text-gray-600",    icon: Circle },
};

const relationshipConfig: Record<Relationship, string> = {
  Spouse:  "bg-pink-100 text-pink-700",
  Child:   "bg-blue-100 text-blue-700",
  Parent:  "bg-purple-100 text-purple-700",
  Sibling: "bg-indigo-100 text-indigo-700",
  Other:   "bg-gray-100 text-gray-600",
};

export function ConversionOpportunitiesClient() {
  const [sortKey, setSortKey] = useState<SortKey>("conversionScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterRelationship, setFilterRelationship] = useState("all");
  const [filterAgeGroup, setFilterAgeGroup] = useState("all");
  const [filterVerification, setFilterVerification] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...DATA];
    if (filterRelationship !== "all") list = list.filter(d => d.relationship === filterRelationship);
    if (filterAgeGroup !== "all") {
      if (filterAgeGroup === "<25") list = list.filter(d => d.age < 25);
      else if (filterAgeGroup === "26-40") list = list.filter(d => d.age >= 26 && d.age <= 40);
      else list = list.filter(d => d.age > 40);
    }
    if (filterVerification !== "all") list = list.filter(d => d.verification === filterVerification);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q) || d.email.toLowerCase().includes(q) || d.id.toLowerCase().includes(q) || d.accountHolder.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "name") return sortDir === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      if (sortKey === "verification") {
        const order = { Verified: 3, Pending: 2, "Not Started": 1 };
        return sortDir === "asc" ? order[a.verification] - order[b.verification] : order[b.verification] - order[a.verification];
      }
      const av = a[sortKey]; const bv = b[sortKey];
      return sortDir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return list;
  }, [filterRelationship, filterAgeGroup, filterVerification, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    const s = new Set(selected); s.has(id) ? s.delete(id) : s.add(id); setSelected(s);
  };
  const allSelected = filtered.length > 0 && filtered.every(d => selected.has(d.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map(d => d.id)));

  const highPotential = DATA.filter(d => d.conversionProbability === "High").length;
  const avgConv = Math.round(DATA.reduce((s, d) => s + d.conversionScore, 0) / DATA.length);
  const lastCampaign = "Apr 25";

  const handleExport = () => {
    const csv = [
      ["Trustee ID","Name","Email","Relationship","Age","Verification","Conv. Probability","Conv. Score","Account Holder","Plan","Last Contact"],
      ...DATA.map(d => [d.id, d.name, d.email, d.relationship, d.age, d.verification, d.conversionProbability, d.conversionScore, d.accountHolder, d.accountHolderPlan, d.lastContact]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "conversion-opportunities.csv"; a.click();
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
        <h1 className="text-2xl font-bold text-gray-900">Trustee & Nominee</h1>
        <p className="text-sm text-gray-500 mt-0.5">Identify and convert high-potential trustees and nominees</p>
      </div>

      <TrusteeTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "High Potential",  value: highPotential, icon: TrendingUp,  color: "text-green-600",  bg: "bg-green-50" },
          { label: "Avg Conversion",  value: `${avgConv}%`, icon: UserCheck,   color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Last Campaign",   value: lastCampaign,  icon: Calendar,    color: "text-purple-600", bg: "bg-purple-50" },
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
          <Mail className="h-3.5 w-3.5" /> Send Invitation
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Megaphone className="h-3.5 w-3.5" /> Assign Campaign
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Data
        </Button>
        {selected.size > 0 && (
          <span className="text-xs text-muted-foreground ml-2">{selected.size} selected</span>
        )}
      </div>

      {/* Chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3">Conversion Opportunities by Relationship Type</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={byRelationship} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="relationship" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="count" name="Total"         fill="#6366f1" radius={[3, 3, 0, 0]} />
              <Bar dataKey="high"  name="High Potential" fill="#22c55e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name, email, ID, or account holder…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
              <SelectTrigger className="h-8 text-xs w-52"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="conversionScore">Conversion Probability (High→Low)</SelectItem>
                <SelectItem value="verification">Verification Status (Verified→Pending)</SelectItem>
                <SelectItem value="age">Age (Youngest–Oldest)</SelectItem>
                <SelectItem value="name">Name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {DATA.length}</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Relationship", value: filterRelationship, set: setFilterRelationship,
              options: [["all","All"],["Spouse","Spouse"],["Child","Child"],["Parent","Parent"],["Sibling","Sibling"],["Other","Other"]] },
            { label: "Age Group", value: filterAgeGroup, set: setFilterAgeGroup,
              options: [["all","All Ages"],["<25","Under 25"],["26-40","26–40"],[">40","Over 40"]] },
            { label: "Verification", value: filterVerification, set: setFilterVerification,
              options: [["all","All"],["Verified","Verified"],["Pending","Pending"],["Not Started","Not Started"]] },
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
                <th className="px-4 py-3 text-left font-semibold">Trustee ID</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Name" /></th>
                <th className="px-4 py-3 text-left font-semibold">Relationship</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="age" label="Age" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="verification" label="Verification" /></th>
                <th className="px-4 py-3 text-left font-semibold">Account Holder</th>
                <th className="px-4 py-3 text-left font-semibold">Engagement</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="conversionScore" label="Conversion Prob." /></th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-400">No opportunities match your filters.</td></tr>
              ) : filtered.map(d => {
                const vCfg = verificationConfig[d.verification];
                const VIcon = vCfg.icon;
                return (
                  <tr key={d.id} className={`hover:bg-gray-50 transition-colors ${selected.has(d.id) ? "bg-blue-50" : ""}`}>
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.has(d.id)} onChange={() => toggleSelect(d.id)} className="rounded" /></td>
                    <td className="px-4 py-3"><span className="font-mono text-xs font-semibold text-[#0a2642]">{d.id}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">{d.name[0]}</div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{d.name}</p>
                          <p className="text-xs text-muted-foreground">{d.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-xs border-0 ${relationshipConfig[d.relationship]}`}>{d.relationship}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-gray-900">{d.age}</span>
                      <p className="text-xs text-muted-foreground">{d.age < 25 ? "Under 25" : d.age <= 40 ? "26–40" : "Over 40"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-xs border-0 flex items-center gap-1 w-fit ${vCfg.badge}`}>
                        <VIcon className="h-3 w-3" />{d.verification}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-semibold text-gray-900">{d.accountHolder}</p>
                      <Badge className={`text-xs border-0 mt-0.5 ${d.accountHolderPlan === "Paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                        {d.accountHolderPlan}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <span className={`text-xs font-bold ${d.engagementScore >= 70 ? "text-green-600" : d.engagementScore >= 45 ? "text-amber-600" : "text-red-600"}`}>
                          {d.engagementScore}%
                        </span>
                        <Progress value={d.engagementScore} className="h-1.5 w-20" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        <Badge className={`text-xs border-0 ${convConfig[d.conversionProbability]}`}>
                          {d.conversionProbability} ({d.conversionScore}%)
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                          <Mail className="h-3 w-3" /> Invite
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
        </div>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground flex items-center justify-between">
          <span>Showing {filtered.length} of {DATA.length} opportunities</span>
          {selected.size > 0 && <span className="text-[#0a2642] font-medium">{selected.size} selected</span>}
        </div>
      </div>
    </div>
  );
}
