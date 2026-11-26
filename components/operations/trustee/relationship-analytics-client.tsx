"use client";

import { useState, useMemo } from "react";
import { TrusteeTabs } from "./trustee-tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, LineChart, Line,
} from "recharts";
import {
  Users, Calendar, MessageSquare, Download, Filter,
  Network, Search, ArrowUpDown, ChevronUp, ChevronDown, TrendingUp,
} from "lucide-react";

type Relationship = "Spouse" | "Child" | "Parent" | "Sibling" | "Other";
type Frequency    = "Weekly" | "Monthly" | "Quarterly" | "Rarely";

interface RelationshipRecord {
  userId: string; trusteeName: string; email: string;
  relationship: Relationship; age: number;
  frequency: Frequency; lastContact: string;
  accountHolder: string; totalInteractions: number;
  conversionScore: number; nomineeCount: number;
  trusteeCount: number; plan: "Trial" | "Paid";
}

const DATA: RelationshipRecord[] = [
  { userId: "U001", trusteeName: "Priya Sharma",   email: "priya@example.com",   relationship: "Spouse",  age: 35, frequency: "Weekly",    lastContact: "2025-04-28", accountHolder: "Ramesh Sharma",  totalInteractions: 18, conversionScore: 75, nomineeCount: 2, trusteeCount: 1, plan: "Paid" },
  { userId: "U002", trusteeName: "Rahul Verma",    email: "rahul@example.com",   relationship: "Child",   age: 25, frequency: "Monthly",   lastContact: "2025-04-20", accountHolder: "Sunil Verma",    totalInteractions: 6,  conversionScore: 50, nomineeCount: 1, trusteeCount: 0, plan: "Trial" },
  { userId: "U003", trusteeName: "Ananya Patel",   email: "ananya@example.com",  relationship: "Spouse",  age: 38, frequency: "Weekly",    lastContact: "2025-04-28", accountHolder: "Kiran Patel",    totalInteractions: 22, conversionScore: 82, nomineeCount: 2, trusteeCount: 1, plan: "Paid" },
  { userId: "U004", trusteeName: "Vikram Singh",   email: "vikram@example.com",  relationship: "Sibling", age: 32, frequency: "Monthly",   lastContact: "2025-04-15", accountHolder: "Arjun Singh",    totalInteractions: 8,  conversionScore: 45, nomineeCount: 1, trusteeCount: 1, plan: "Paid" },
  { userId: "U005", trusteeName: "Meera Nair",     email: "meera@example.com",   relationship: "Child",   age: 22, frequency: "Quarterly", lastContact: "2025-04-10", accountHolder: "Rajan Nair",     totalInteractions: 3,  conversionScore: 25, nomineeCount: 0, trusteeCount: 0, plan: "Trial" },
  { userId: "U006", trusteeName: "Aditya Joshi",   email: "aditya@example.com",  relationship: "Parent",  age: 58, frequency: "Weekly",    lastContact: "2025-04-22", accountHolder: "Kavya Joshi",    totalInteractions: 14, conversionScore: 68, nomineeCount: 2, trusteeCount: 1, plan: "Paid" },
  { userId: "U007", trusteeName: "Sneha Kulkarni", email: "sneha@example.com",   relationship: "Spouse",  age: 34, frequency: "Monthly",   lastContact: "2025-04-18", accountHolder: "Rohit Kulkarni", totalInteractions: 9,  conversionScore: 55, nomineeCount: 1, trusteeCount: 1, plan: "Paid" },
  { userId: "U008", trusteeName: "Arjun Reddy",    email: "arjun@example.com",   relationship: "Child",   age: 28, frequency: "Weekly",    lastContact: "2025-04-26", accountHolder: "Deepak Reddy",   totalInteractions: 16, conversionScore: 71, nomineeCount: 2, trusteeCount: 1, plan: "Paid" },
  { userId: "U009", trusteeName: "Divya Sharma",   email: "divya@example.com",   relationship: "Other",   age: 42, frequency: "Rarely",    lastContact: "2025-03-30", accountHolder: "Suresh Sharma",  totalInteractions: 2,  conversionScore: 18, nomineeCount: 0, trusteeCount: 0, plan: "Trial" },
  { userId: "U010", trusteeName: "Rohan Das",      email: "rohan@example.com",   relationship: "Sibling", age: 30, frequency: "Monthly",   lastContact: "2025-04-12", accountHolder: "Priya Das",      totalInteractions: 7,  conversionScore: 48, nomineeCount: 1, trusteeCount: 1, plan: "Paid" },
];

// Pie chart data
const relBreakdown = ["Spouse","Child","Parent","Sibling","Other"].map(r => ({
  name: r, value: DATA.filter(d => d.relationship === r).length,
}));
const PIE_COLORS = ["#6366f1","#22c55e","#f59e0b","#3b82f6","#94a3b8"];

// Frequency trend
const freqTrend = [
  { month: "Nov", weekly: 4, monthly: 8, quarterly: 3 },
  { month: "Dec", weekly: 5, monthly: 9, quarterly: 3 },
  { month: "Jan", weekly: 6, monthly: 10, quarterly: 4 },
  { month: "Feb", weekly: 7, monthly: 10, quarterly: 3 },
  { month: "Mar", weekly: 8, monthly: 11, quarterly: 4 },
  { month: "Apr", weekly: 9, monthly: 12, quarterly: 4 },
];

// Age distribution
const ageGroups = [
  { group: "Under 25", count: DATA.filter(d => d.age < 25).length },
  { group: "26–35",    count: DATA.filter(d => d.age >= 26 && d.age <= 35).length },
  { group: "36–45",    count: DATA.filter(d => d.age >= 36 && d.age <= 45).length },
  { group: "Over 45",  count: DATA.filter(d => d.age > 45).length },
];

type SortKey = "relationship" | "age" | "totalInteractions" | "trusteeName";

const relConfig: Record<Relationship, string> = {
  Spouse:  "bg-pink-100 text-pink-700",
  Child:   "bg-blue-100 text-blue-700",
  Parent:  "bg-purple-100 text-purple-700",
  Sibling: "bg-indigo-100 text-indigo-700",
  Other:   "bg-gray-100 text-gray-600",
};

const freqConfig: Record<Frequency, string> = {
  Weekly:    "bg-green-100 text-green-700",
  Monthly:   "bg-blue-100 text-blue-700",
  Quarterly: "bg-amber-100 text-amber-700",
  Rarely:    "bg-red-100 text-red-700",
};

export function RelationshipAnalyticsClient() {
  const [sortKey, setSortKey] = useState<SortKey>("totalInteractions");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterRelationship, setFilterRelationship] = useState("all");
  const [filterFrequency, setFilterFrequency] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = [...DATA];
    if (filterRelationship !== "all") list = list.filter(d => d.relationship === filterRelationship);
    if (filterFrequency !== "all") list = list.filter(d => d.frequency === filterFrequency);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(d => d.trusteeName.toLowerCase().includes(q) || d.userId.toLowerCase().includes(q) || d.accountHolder.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortKey === "trusteeName") return sortDir === "asc" ? a.trusteeName.localeCompare(b.trusteeName) : b.trusteeName.localeCompare(a.trusteeName);
      if (sortKey === "relationship") return sortDir === "asc" ? a.relationship.localeCompare(b.relationship) : b.relationship.localeCompare(a.relationship);
      const av = a[sortKey] as number; const bv = b[sortKey] as number;
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return list;
  }, [filterRelationship, filterFrequency, search, sortKey, sortDir]);

  const mostCommon = relBreakdown.sort((a, b) => b.value - a.value)[0].name;
  const avgAge = Math.round(DATA.reduce((s, d) => s + d.age, 0) / DATA.length);
  const weeklyContacts = DATA.filter(d => d.frequency === "Weekly").length * 2;

  const handleExport = () => {
    const csv = [
      ["User ID","Trustee/Nominee Name","Email","Relationship","Age","Frequency","Last Contact","Account Holder","Total Interactions","Conv. Score"],
      ...DATA.map(d => [d.userId, d.trusteeName, d.email, d.relationship, d.age, d.frequency, d.lastContact, d.accountHolder, d.totalInteractions, d.conversionScore]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "relationship-analytics.csv"; a.click();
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
        <p className="text-sm text-gray-500 mt-0.5">Relationship patterns, communication frequency, and network insights</p>
      </div>

      <TrusteeTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Most Common",     value: mostCommon,        icon: Users,          color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Avg Age",         value: `${avgAge} yrs`,   icon: Calendar,       color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Weekly Contacts", value: weeklyContacts,    icon: MessageSquare,  color: "text-green-600",  bg: "bg-green-50" },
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
          <Filter className="h-3.5 w-3.5" /> Filter by Relationship
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Insights
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Network className="h-3.5 w-3.5" /> View Network
        </Button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Relationship Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={relBreakdown} cx="50%" cy="50%" outerRadius={75} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {relBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Communication Frequency Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={freqTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="weekly"    name="Weekly"    stroke="#22c55e" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="monthly"   name="Monthly"   stroke="#3b82f6" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="quarterly" name="Quarterly" stroke="#f59e0b" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Age Group Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ageGroups} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="group" tick={{ fontSize: 10 }} width={60} />
                <Tooltip />
                <Bar dataKey="count" name="Count" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name, user ID, or account holder…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
              <SelectTrigger className="h-8 text-xs w-52"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="relationship">Relationship Type (A–Z)</SelectItem>
                <SelectItem value="age">Age (Youngest–Oldest)</SelectItem>
                <SelectItem value="totalInteractions">Communication Frequency (High–Low)</SelectItem>
                <SelectItem value="trusteeName">Name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {DATA.length}</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Relationship", value: filterRelationship, set: setFilterRelationship,
              options: [["all","All"],["Spouse","Spouse"],["Child","Child"],["Parent","Parent"],["Sibling","Sibling"],["Other","Other"]] },
            { label: "Frequency", value: filterFrequency, set: setFilterFrequency,
              options: [["all","All"],["Weekly","Weekly"],["Monthly","Monthly"],["Quarterly","Quarterly"],["Rarely","Rarely"]] },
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
                <th className="px-4 py-3 text-left font-semibold">User ID</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="trusteeName" label="Trustee/Nominee Name" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="relationship" label="Relationship" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="age" label="Age" /></th>
                <th className="px-4 py-3 text-left font-semibold">Account Holder</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="totalInteractions" label="Frequency" /></th>
                <th className="px-4 py-3 text-left font-semibold">Last Contact</th>
                <th className="px-4 py-3 text-left font-semibold">Network</th>
                <th className="px-4 py-3 text-left font-semibold">Conv. Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-12 text-center text-gray-400">No records match your filters.</td></tr>
              ) : filtered.map(d => (
                <tr key={d.userId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><span className="font-mono text-xs font-semibold text-[#0a2642]">{d.userId}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">{d.trusteeName[0]}</div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{d.trusteeName}</p>
                        <p className="text-xs text-muted-foreground">{d.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 ${relConfig[d.relationship]}`}>{d.relationship}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-gray-900">{d.age}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-gray-900">{d.accountHolder}</p>
                    <Badge className={`text-xs border-0 mt-0.5 ${d.plan === "Paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{d.plan}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 ${freqConfig[d.frequency]}`}>{d.frequency}</Badge>
                    <p className="text-xs text-muted-foreground mt-0.5">{d.totalInteractions} interactions</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(d.lastContact).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{d.nomineeCount} nom.</span>
                      <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" />{d.trusteeCount} trust.</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${d.conversionScore >= 65 ? "text-green-600" : d.conversionScore >= 45 ? "text-amber-600" : "text-red-600"}`}>
                      {d.conversionScore}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
          {filtered.length} record{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
