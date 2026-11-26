"use client";

import { useState, useMemo } from "react";
import { CampaignsTabs } from "./campaigns-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  Megaphone, MousePointerClick, TrendingUp, IndianRupee,
  Download, Plus, Edit2, Pause, Search, ArrowUpDown,
  ChevronUp, ChevronDown, Play, Eye,
} from "lucide-react";

type CampaignChannel = "Email" | "Social Media" | "Paid Ads" | "SMS" | "Push";
type CampaignStatus  = "Active" | "Paused" | "Ended";

interface Campaign {
  id: string; name: string; channel: CampaignChannel; status: CampaignStatus;
  startDate: string; endDate: string; target: string;
  reach: number; clicks: number; ctr: number;
  conversions: number; conversionRate: number;
  spend: number; revenue: number; roi: number;
  budget: number; budgetUsed: number;
  daysLeft: number;
}

const CAMPAIGNS: Campaign[] = [
  { id: "C001", name: "Family Security Plan",    channel: "Email",        status: "Active",  startDate: "2025-04-01", endDate: "2025-04-30", target: "Trial users expiring",  reach: 4200,  clicks: 1176, ctr: 28.0, conversions: 147, conversionRate: 12.5, spend: 8000,  revenue: 147000, roi: 1737, budget: 10000, budgetUsed: 80,  daysLeft: 2 },
  { id: "C002", name: "Emergency Planning",      channel: "Social Media", status: "Active",  startDate: "2025-04-05", endDate: "2025-04-30", target: "25–45 age group",       reach: 8500,  clicks: 1870, ctr: 22.0, conversions: 191, conversionRate: 10.2, spend: 12000, revenue: 191000, roi: 1492, budget: 15000, budgetUsed: 80,  daysLeft: 2 },
  { id: "C003", name: "Legacy Keeper Launch",    channel: "Paid Ads",     status: "Active",  startDate: "2025-03-15", endDate: "2025-05-15", target: "Broad audience",        reach: 15000, clicks: 2700, ctr: 18.0, conversions: 270, conversionRate: 10.0, spend: 25000, revenue: 270000, roi: 980,  budget: 30000, budgetUsed: 83,  daysLeft: 17 },
  { id: "C004", name: "Trial Expiry Nudge",      channel: "Email",        status: "Active",  startDate: "2025-04-10", endDate: "2025-04-30", target: "Expiring trial users",  reach: 320,   clicks: 102,  ctr: 31.9, conversions: 22,  conversionRate: 21.6, spend: 0,     revenue: 22000,  roi: 0,    budget: 0,     budgetUsed: 0,   daysLeft: 2 },
  { id: "C005", name: "Referral Bonus Drive",    channel: "SMS",          status: "Paused",  startDate: "2025-03-01", endDate: "2025-04-15", target: "Existing paid users",   reach: 2100,  clicks: 378,  ctr: 18.0, conversions: 45,  conversionRate: 11.9, spend: 5000,  revenue: 45000,  roi: 800,  budget: 6000,  budgetUsed: 83,  daysLeft: 0 },
  { id: "C006", name: "Feature Highlight Series",channel: "Push",         status: "Ended",   startDate: "2025-02-01", endDate: "2025-03-31", target: "All active users",      reach: 6800,  clicks: 952,  ctr: 14.0, conversions: 95,  conversionRate: 9.98, spend: 3000,  revenue: 95000,  roi: 3067, budget: 3000,  budgetUsed: 100, daysLeft: 0 },
];

const weeklyData = [
  { week: "W1", email: 42, social: 68, paid_ads: 95 },
  { week: "W2", email: 55, social: 72, paid_ads: 88 },
  { week: "W3", email: 61, social: 80, paid_ads: 102 },
  { week: "W4", email: 70, social: 85, paid_ads: 95 },
];

type SortKey = "startDate" | "ctr" | "conversions" | "name" | "roi";

const channelConfig: Record<CampaignChannel, string> = {
  "Email":        "bg-blue-100 text-blue-700",
  "Social Media": "bg-purple-100 text-purple-700",
  "Paid Ads":     "bg-orange-100 text-orange-700",
  "SMS":          "bg-green-100 text-green-700",
  "Push":         "bg-teal-100 text-teal-700",
};

const statusConfig: Record<CampaignStatus, string> = {
  Active: "bg-green-100 text-green-700",
  Paused: "bg-amber-100 text-amber-700",
  Ended:  "bg-gray-100 text-gray-600",
};

export function ActiveCampaignsClient() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(CAMPAIGNS);
  const [sortKey, setSortKey] = useState<SortKey>("startDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterChannel, setFilterChannel] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = [...campaigns];
    if (filterChannel !== "all") list = list.filter(c => c.channel === filterChannel);
    if (filterStatus !== "all") list = list.filter(c => c.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.target.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : a[sortKey];
      const bv = sortKey === "name" ? b.name : b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [campaigns, filterChannel, filterStatus, search, sortKey, sortDir]);

  const togglePause = (id: string) =>
    setCampaigns(prev => prev.map(c => c.id === id
      ? { ...c, status: c.status === "Active" ? "Paused" : "Active" as CampaignStatus }
      : c));

  const running   = campaigns.filter(c => c.status === "Active").length;
  const avgCtr    = (campaigns.filter(c => c.status === "Active").reduce((s, c) => s + c.ctr, 0) / running).toFixed(0);
  const topCampaign = [...campaigns].sort((a, b) => b.conversions - a.conversions)[0];
  const totalRevenue = campaigns.reduce((s, c) => s + c.revenue, 0);

  const handleExport = () => {
    const csv = [
      ["Campaign ID","Name","Channel","Status","Start","End","Reach","Clicks","CTR %","Conversions","Conv. Rate %","Spend","Revenue","ROI %"],
      ...campaigns.map(c => [c.id, c.name, c.channel, c.status, c.startDate, c.endDate, c.reach, c.clicks, c.ctr, c.conversions, c.conversionRate, c.spend, c.revenue, c.roi]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "active-campaigns.csv"; a.click();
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
        <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage active campaigns, build new ones, and track performance</p>
      </div>

      <CampaignsTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Campaigns Running", value: running,                                icon: Megaphone,         color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Avg CTR",           value: `${avgCtr}%`,                           icon: MousePointerClick, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Top Campaign",      value: topCampaign.name.split(" ").slice(0,2).join(" "), icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
          { label: "Total Revenue",     value: `₹${(totalRevenue/100000).toFixed(1)}L`,icon: IndianRupee,       color: "text-amber-600",  bg: "bg-amber-50" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${k.bg}`}><Icon className={`h-5 w-5 ${k.color}`} /></div>
                <div className="min-w-0">
                  <p className={`text-xl font-bold ${k.color} truncate`}>{k.value}</p>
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
          <Plus className="h-3.5 w-3.5" /> Create New Campaign
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Edit2 className="h-3.5 w-3.5" /> Edit Campaign
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Pause className="h-3.5 w-3.5" /> Pause Campaign
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> Export Performance Data
        </Button>
      </div>

      {/* Chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3">Weekly Conversions by Channel</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="email"    name="Email"        stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="social"   name="Social Media" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="paid_ads" name="Paid Ads"     stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by campaign name, ID, or target…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
              <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="startDate">Start Date (Newest)</SelectItem>
                <SelectItem value="ctr">CTR (High–Low)</SelectItem>
                <SelectItem value="conversions">Conversions (High–Low)</SelectItem>
                <SelectItem value="roi">ROI (High–Low)</SelectItem>
                <SelectItem value="name">Name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {campaigns.length}</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Channel", value: filterChannel, set: setFilterChannel,
              options: [["all","All Channels"],["Email","Email"],["Social Media","Social Media"],["Paid Ads","Paid Ads"],["SMS","SMS"],["Push","Push"]] },
            { label: "Status", value: filterStatus, set: setFilterStatus,
              options: [["all","All Status"],["Active","Active"],["Paused","Paused"],["Ended","Ended"]] },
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
                <th className="px-4 py-3 text-left font-semibold">Campaign ID</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Name" /></th>
                <th className="px-4 py-3 text-left font-semibold">Channel</th>
                <th className="px-4 py-3 text-left font-semibold">Reach / Clicks</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="ctr" label="CTR" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="conversions" label="Conversions" /></th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="roi" label="ROI" /></th>
                <th className="px-4 py-3 text-left font-semibold">Budget</th>
                <th className="px-4 py-3 text-left font-semibold"><SortBtn col="startDate" label="Dates" /></th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={11} className="px-4 py-12 text-center text-gray-400">No campaigns match your filters.</td></tr>
              ) : filtered.map(c => (
                <tr key={c.id} className={`hover:bg-gray-50 transition-colors ${c.status === "Ended" ? "opacity-60" : ""}`}>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-semibold text-[#0a2642]">{c.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.target}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 ${channelConfig[c.channel]}`}>{c.channel}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold text-gray-900">{c.reach.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{c.clicks.toLocaleString()} clicks</p>
                    <Progress value={(c.clicks / c.reach) * 100} className="h-1 w-20 mt-1" />
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${c.ctr >= 25 ? "text-green-600" : c.ctr >= 18 ? "text-amber-600" : "text-red-600"}`}>
                      {c.ctr}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-bold text-gray-900">{c.conversions}</p>
                    <p className="text-xs text-muted-foreground">{c.conversionRate}% rate</p>
                  </td>
                  <td className="px-4 py-3">
                    {c.spend > 0 ? (
                      <div>
                        <p className={`text-sm font-bold ${c.roi >= 1000 ? "text-green-600" : c.roi >= 500 ? "text-amber-600" : "text-gray-700"}`}>{c.roi}%</p>
                        <p className="text-xs text-muted-foreground">₹{c.spend.toLocaleString("en-IN")} spent</p>
                      </div>
                    ) : <span className="text-xs text-muted-foreground">Organic</span>}
                  </td>
                  <td className="px-4 py-3">
                    {c.budget > 0 ? (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{c.budgetUsed}%</span>
                          <span className="text-muted-foreground">₹{(c.budget/1000).toFixed(0)}K</span>
                        </div>
                        <Progress value={c.budgetUsed} className={`h-1.5 w-20 ${c.budgetUsed >= 90 ? "[&>div]:bg-red-500" : c.budgetUsed >= 75 ? "[&>div]:bg-amber-500" : ""}`} />
                      </div>
                    ) : <span className="text-xs text-muted-foreground">No budget</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    <p>{new Date(c.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                    <p>→ {new Date(c.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                    {c.daysLeft > 0 && <p className={`font-medium ${c.daysLeft <= 3 ? "text-red-600" : "text-amber-600"}`}>{c.daysLeft}d left</p>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 ${statusConfig[c.status]}`}>{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button size="sm" className="h-7 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1">
                        <Eye className="h-3 w-3" /> View
                      </Button>
                      {c.status !== "Ended" && (
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                          onClick={() => togglePause(c.id)}>
                          {c.status === "Active" ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
          {filtered.length} campaign{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
