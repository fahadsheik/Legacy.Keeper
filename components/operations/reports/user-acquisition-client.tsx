"use client";

import { useState, useMemo } from "react";
import { OpsReportsTabs } from "./ops-reports-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ResponsiveTable, ColumnDef } from "@/components/ui/responsive-table";
import { ResponsiveGrid } from "@/components/layout/responsive-grid";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  UserPlus, Users, TrendingUp, Download, Mail, Megaphone,
  Search, Filter, CheckCircle2, Clock, Circle,
} from "lucide-react";

type ReferralSource = "Affiliate" | "Organic" | "Paid Ads";
type OnboardingStatus = "Completed" | "In Progress" | "Not Started";

interface NewUser {
  id: string; name: string; email: string; phone?: string;
  referralSource: ReferralSource; onboardingStatus: OnboardingStatus;
  signupDate: string; plan: "trial" | "paid";
  affiliateCode?: string; campaign?: string;
}

const USERS: NewUser[] = [
  { id: "U001", name: "Priya Sharma",   email: "priya@example.com",   phone: "+91 98765 43210", referralSource: "Affiliate", onboardingStatus: "Completed",   signupDate: "2025-04-28", plan: "trial", affiliateCode: "AFF-ROHAN" },
  { id: "U002", name: "Rahul Verma",    email: "rahul@example.com",   phone: "+91 87654 32109", referralSource: "Organic",   onboardingStatus: "In Progress", signupDate: "2025-04-27", plan: "trial" },
  { id: "U003", name: "Ananya Patel",   email: "ananya@example.com",                            referralSource: "Paid Ads",  onboardingStatus: "Not Started", signupDate: "2025-04-27", plan: "trial", campaign: "Google-Apr25" },
  { id: "U004", name: "Vikram Singh",   email: "vikram@example.com",  phone: "+91 76543 21098", referralSource: "Affiliate", onboardingStatus: "Completed",   signupDate: "2025-04-26", plan: "paid",  affiliateCode: "AFF-SNEHA" },
  { id: "U005", name: "Meera Nair",     email: "meera@example.com",                             referralSource: "Organic",   onboardingStatus: "Completed",   signupDate: "2025-04-26", plan: "trial" },
  { id: "U006", name: "Aditya Joshi",   email: "aditya@example.com",  phone: "+91 65432 10987", referralSource: "Affiliate", onboardingStatus: "In Progress", signupDate: "2025-04-25", plan: "trial", affiliateCode: "AFF-ROHAN" },
  { id: "U007", name: "Kavya Iyer",     email: "kavya@example.com",                             referralSource: "Organic",   onboardingStatus: "Completed",   signupDate: "2025-04-25", plan: "paid" },
  { id: "U008", name: "Rohan Das",      email: "rohan@example.com",   phone: "+91 54321 09876", referralSource: "Paid Ads",  onboardingStatus: "Not Started", signupDate: "2025-04-24", plan: "trial", campaign: "Meta-Apr24" },
  { id: "U009", name: "Sneha Kulkarni", email: "sneha@example.com",                             referralSource: "Affiliate", onboardingStatus: "Completed",   signupDate: "2025-04-24", plan: "paid",  affiliateCode: "AFF-ROHIT" },
  { id: "U010", name: "Arjun Reddy",    email: "arjun@example.com",   phone: "+91 43210 98765", referralSource: "Organic",   onboardingStatus: "In Progress", signupDate: "2025-04-23", plan: "trial" },
];

const trendData = [
  { day: "Apr 22", affiliate: 4, organic: 6, paid_ads: 3 },
  { day: "Apr 23", affiliate: 5, organic: 8, paid_ads: 2 },
  { day: "Apr 24", affiliate: 7, organic: 5, paid_ads: 4 },
  { day: "Apr 25", affiliate: 6, organic: 9, paid_ads: 3 },
  { day: "Apr 26", affiliate: 8, organic: 7, paid_ads: 5 },
  { day: "Apr 27", affiliate: 9, organic: 10, paid_ads: 4 },
  { day: "Apr 28", affiliate: 11, organic: 8, paid_ads: 6 },
];

const onboardingData = [
  { status: "Completed",   count: 5 },
  { status: "In Progress", count: 3 },
  { status: "Not Started", count: 2 },
];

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

/**
 * UserAcquisitionClient component with responsive layout
 * Validates: Requirements 12.3, 12.4, 12.5, 17.4
 */
export function UserAcquisitionClient() {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [filterSource, setFilterSource] = useState("all");
  const [filterOnboarding, setFilterOnboarding] = useState("all");
  const [filterDate, setFilterDate] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filterOpen, setFilterOpen] = useState(false);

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
    return list;
  }, [filterSource, filterOnboarding, filterDate, search]);

  const toggleSelect = (id: string) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };

  const handleExport = () => {
    const csv = [
      ["User ID","Name","Email","Referral Source","Onboarding Status","Sign-up Date","Plan"],
      ...filtered.map(u => [u.id, u.name, u.email, u.referralSource, u.onboardingStatus, u.signupDate, u.plan]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "user-acquisition.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const newUsers = USERS.length;
  const trials   = USERS.filter(u => u.plan === "trial").length;
  const paid     = USERS.filter(u => u.plan === "paid").length;

  // Define table columns
  const columns: ColumnDef<NewUser>[] = [
    {
      id: "name",
      header: "User",
      essential: true,
      cell: (user) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">
            {user.name[0]}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      id: "referralSource",
      header: "Source",
      essential: true,
      cell: (user) => (
        <div className="space-y-0.5">
          <Badge className={`text-xs border-0 ${sourceConfig[user.referralSource]}`}>{user.referralSource}</Badge>
          {user.affiliateCode && <p className="text-xs text-muted-foreground">{user.affiliateCode}</p>}
          {user.campaign && <p className="text-xs text-muted-foreground">{user.campaign}</p>}
        </div>
      ),
    },
    {
      id: "onboardingStatus",
      header: "Status",
      essential: true,
      cell: (user) => {
        const cfg = onboardingConfig[user.onboardingStatus];
        const Icon = cfg.icon;
        return (
          <Badge className={`text-xs border-0 flex items-center gap-1 w-fit ${cfg.badge}`}>
            <Icon className="h-3 w-3" />{user.onboardingStatus}
          </Badge>
        );
      },
    },
    {
      id: "signupDate",
      header: "Sign-up Date",
      cell: (user) => (
        <span className="text-xs text-muted-foreground">
          {new Date(user.signupDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      ),
    },
    {
      id: "plan",
      header: "Plan",
      cell: (user) => (
        <Badge className={`text-xs border-0 capitalize ${user.plan === "paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
          {user.plan}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (user) => (
        <div className="flex gap-1">
          <Button size="sm" variant="outline" className="h-9 sm:h-7 text-xs gap-1 min-w-[44px]">
            <Mail className="h-3 w-3" /> <span className="hidden sm:inline">Email</span>
          </Button>
        </div>
      ),
    },
  ];

  // Filter panel content
  const FilterPanel = () => (
    <div className="space-y-4">
      {[
        { label: "Referral Source", value: filterSource, set: setFilterSource,
          options: [["all","All Sources"],["Affiliate","Affiliate"],["Organic","Organic"],["Paid Ads","Paid Ads"]] },
        { label: "Onboarding Status", value: filterOnboarding, set: setFilterOnboarding,
          options: [["all","All Status"],["Completed","Completed"],["In Progress","In Progress"],["Not Started","Not Started"]] },
        { label: "Sign-up Date", value: filterDate, set: setFilterDate,
          options: [["all","All Time"],["7d","Last 7 days"],["30d","Last 30 days"]] },
      ].map(f => (
        <div key={f.label} className="space-y-2">
          <label className="text-sm font-medium">{f.label}</label>
          <Select value={f.value} onValueChange={f.set}>
            <SelectTrigger className={`h-11 sm:h-9 text-sm ${f.value !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">User acquisition, affiliate performance, and campaign analytics</p>
      </div>

      <OpsReportsTabs />

      {/* KPI cards */}
      <ResponsiveGrid cols={{ mobile: 1, tablet: 3, desktop: 3 }} gap="md">
        {[
          { label: "New Users",       value: newUsers, icon: UserPlus,    color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Trials",          value: trials,   icon: Users,       color: "text-amber-600",  bg: "bg-amber-50" },
          { label: "Paid Conversions",value: paid,     icon: TrendingUp,  color: "text-green-600",  bg: "bg-green-50" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 sm:p-6 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${k.bg}`}><Icon className={`h-5 w-5 ${k.color}`} /></div>
                <div>
                  <p className={`text-2xl sm:text-3xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-sm text-muted-foreground">{k.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </ResponsiveGrid>

      {/* Action buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" className="gap-1.5 text-xs h-11 sm:h-9 bg-[#0a2642] hover:bg-[#0a2642]/90 min-w-[44px]">
          <Mail className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Send Welcome Email</span>
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs h-11 sm:h-9 min-w-[44px]">
          <Megaphone className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Assign Campaign</span>
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs h-11 sm:h-9 min-w-[44px]" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Export</span>
        </Button>
        {selected.size > 0 && (
          <span className="text-xs text-muted-foreground ml-2">{selected.size} selected</span>
        )}
      </div>

      {/* Charts */}
      <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 3 }} gap="md">
        <Card className="md:col-span-2">
          <CardContent className="p-4 sm:p-6">
            <p className="text-sm font-semibold mb-3">Daily Signups by Source (Last 7 Days)</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  {[["affiliate","#f97316"],["organic","#22c55e"],["paid_ads","#3b82f6"]].map(([k, c]) => (
                    <linearGradient key={k} id={`grad-${k}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={c} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={c} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="affiliate" name="Affiliate" stroke="#f97316" fill="url(#grad-affiliate)" strokeWidth={2} />
                <Area type="monotone" dataKey="organic"   name="Organic"   stroke="#22c55e" fill="url(#grad-organic)"   strokeWidth={2} />
                <Area type="monotone" dataKey="paid_ads"  name="Paid Ads"  stroke="#3b82f6" fill="url(#grad-paid_ads)"  strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <p className="text-sm font-semibold mb-3">Onboarding Status</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={onboardingData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="status" tick={{ fontSize: 10 }} width={80} />
                <Tooltip />
                <Bar dataKey="count" name="Users" fill="#0a2642" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </ResponsiveGrid>

      {/* Search and Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name, email, or user ID…" className="pl-8 h-11 sm:h-9 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          
          {/* Mobile: Filter button with sheet */}
          {isMobile ? (
            <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="h-11 gap-2 min-w-[44px]">
                  <Filter className="h-4 w-4" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[80vh]">
                <SheetHeader>
                  <SheetTitle>Filter Users</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterPanel />
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            /* Desktop: Inline filters */
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: "Source", value: filterSource, set: setFilterSource,
                  options: [["all","All"],["Affiliate","Affiliate"],["Organic","Organic"],["Paid Ads","Paid Ads"]] },
                { label: "Status", value: filterOnboarding, set: setFilterOnboarding,
                  options: [["all","All"],["Completed","Completed"],["In Progress","In Progress"],["Not Started","Not Started"]] },
                { label: "Date", value: filterDate, set: setFilterDate,
                  options: [["all","All Time"],["7d","7 days"],["30d","30 days"]] },
              ].map(f => (
                <Select key={f.label} value={f.value} onValueChange={f.set}>
                  <SelectTrigger className={`h-9 text-xs w-32 ${f.value !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              ))}
            </div>
          )}
        </div>
        <span className="text-xs text-muted-foreground">{filtered.length} of {USERS.length} users</span>
      </div>

      {/* Responsive Table */}
      <ResponsiveTable
        data={filtered}
        columns={columns}
        keyExtractor={(user) => user.id}
        essentialColumns={["name", "referralSource", "onboardingStatus"]}
        enableExpand={true}
      />
    </div>
  );
}
