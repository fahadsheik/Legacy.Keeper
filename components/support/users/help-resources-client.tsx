"use client";

import { useState, useMemo } from "react";
import { UserSupportTabs } from "./user-support-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Search, Share2, BookOpen, ChevronUp, ChevronDown,
  FileText, Wrench, CreditCard, Shield, Users, HelpCircle,
  ExternalLink, Copy, Check, TrendingUp,
} from "lucide-react";

type ResourceCategory = "Account Setup" | "Billing" | "Troubleshooting" | "Emergency" | "Features" | "Onboarding";

interface Resource {
  id: string;
  name: string;
  category: ResourceCategory;
  description: string;
  usageCount: number;
  lastShared: string;
  url: string;
  tags: string[];
  type: "guide" | "faq" | "video" | "template";
}

const RESOURCES: Resource[] = [
  { id: "r01", name: "Add a Trustee",              category: "Account Setup",   description: "Step-by-step guide to adding and managing trustees",                  usageCount: 25, lastShared: "2025-04-28", url: "#", tags: ["trustee", "setup"],          type: "guide" },
  { id: "r02", name: "Document Upload Guide",      category: "Troubleshooting", description: "Fix common document upload errors including size and format issues",   usageCount: 18, lastShared: "2025-04-27", url: "#", tags: ["upload", "pdf", "error"],    type: "guide" },
  { id: "r03", name: "Subscription & Billing FAQ", category: "Billing",         description: "Answers to common billing, payment, and subscription questions",       usageCount: 31, lastShared: "2025-04-28", url: "#", tags: ["billing", "payment", "faq"],  type: "faq" },
  { id: "r04", name: "Emergency Access Protocol",  category: "Emergency",       description: "How to handle emergency vault access requests and verification",       usageCount: 14, lastShared: "2025-04-26", url: "#", tags: ["emergency", "vault"],         type: "guide" },
  { id: "r05", name: "Nominee Setup Walkthrough",  category: "Account Setup",   description: "Complete guide to setting up nominees and sending invitations",        usageCount: 22, lastShared: "2025-04-27", url: "#", tags: ["nominee", "invite"],          type: "guide" },
  { id: "r06", name: "Password Reset Steps",       category: "Troubleshooting", description: "How to reset password via email link or admin override",               usageCount: 38, lastShared: "2025-04-28", url: "#", tags: ["password", "login"],          type: "faq" },
  { id: "r07", name: "Will Creation Guide",        category: "Features",        description: "How to create, edit, and finalize a will document in Legacy Keeper",   usageCount: 12, lastShared: "2025-04-25", url: "#", tags: ["will", "document"],           type: "guide" },
  { id: "r08", name: "Trial to Paid Conversion",   category: "Billing",         description: "Guide users through upgrading from trial to paid subscription",        usageCount: 19, lastShared: "2025-04-27", url: "#", tags: ["trial", "upgrade"],           type: "guide" },
  { id: "r09", name: "2FA Setup & Reset",          category: "Account Setup",   description: "Enable, disable, or reset two-factor authentication",                  usageCount: 16, lastShared: "2025-04-26", url: "#", tags: ["2fa", "security"],            type: "guide" },
  { id: "r10", name: "Onboarding Checklist",       category: "Onboarding",      description: "New user onboarding checklist to ensure full account setup",           usageCount: 9,  lastShared: "2025-04-24", url: "#", tags: ["onboarding", "new-user"],     type: "template" },
  { id: "r11", name: "Insurance Vault Guide",      category: "Features",        description: "How to add and manage insurance policies in the vault",                usageCount: 8,  lastShared: "2025-04-23", url: "#", tags: ["insurance", "vault"],          type: "guide" },
  { id: "r12", name: "Refund Request Process",     category: "Billing",         description: "Internal process for handling refund requests and Razorpay disputes",  usageCount: 11, lastShared: "2025-04-25", url: "#", tags: ["refund", "razorpay"],          type: "template" },
];

const categoryConfig: Record<ResourceCategory, { icon: React.ElementType; color: string; bg: string }> = {
  "Account Setup":   { icon: Users,      color: "text-blue-600",   bg: "bg-blue-50" },
  "Billing":         { icon: CreditCard, color: "text-green-600",  bg: "bg-green-50" },
  "Troubleshooting": { icon: Wrench,     color: "text-amber-600",  bg: "bg-amber-50" },
  "Emergency":       { icon: Shield,     color: "text-red-600",    bg: "bg-red-50" },
  "Features":        { icon: BookOpen,   color: "text-purple-600", bg: "bg-purple-50" },
  "Onboarding":      { icon: HelpCircle, color: "text-teal-600",   bg: "bg-teal-50" },
};

const typeConfig: Record<string, string> = {
  guide:    "bg-blue-100 text-blue-700",
  faq:      "bg-green-100 text-green-700",
  video:    "bg-purple-100 text-purple-700",
  template: "bg-amber-100 text-amber-700",
};

type SortKey = "name" | "usageCount";

export function HelpResourcesClient() {
  const [sortKey, setSortKey] = useState<SortKey>("usageCount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...RESOURCES];
    if (filterCategory !== "all") list = list.filter(r => r.category === filterCategory);
    if (filterType !== "all") list = list.filter(r => r.type === filterType);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(r => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q) || r.tags.some(t => t.includes(q)));
    }
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : a.usageCount;
      const bv = sortKey === "name" ? b.name : b.usageCount;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterCategory, filterType, search, sortKey, sortDir]);

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(`https://legacykeeper.in${url}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  const topResources = [...RESOURCES].sort((a, b) => b.usageCount - a.usageCount).slice(0, 4);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Help Resources</h1>
        <p className="text-sm text-gray-500 mt-0.5">Guides, FAQs, and templates to share with users</p>
      </div>

      <UserSupportTabs />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Resources",  value: RESOURCES.length,                                                    color: "text-blue-600" },
          { label: "Shared Today",     value: RESOURCES.filter(r => r.lastShared === "2025-04-28").length,          color: "text-green-600" },
          { label: "Most Shared",      value: "Password Reset",                                                     color: "text-amber-600" },
          { label: "Total Shares",     value: RESOURCES.reduce((s, r) => s + r.usageCount, 0),                     color: "text-purple-600" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-3">
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Top resources quick access */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Most Used Resources</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {topResources.map(r => {
            const cfg = categoryConfig[r.category];
            const Icon = cfg.icon;
            return (
              <div key={r.id} className="bg-white border rounded-xl p-3 hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-1.5 rounded-lg ${cfg.bg}`}>
                    <Icon className={`h-3.5 w-3.5 ${cfg.color}`} />
                  </div>
                  <Badge className={`text-xs border-0 ${typeConfig[r.type]}`}>{r.type}</Badge>
                </div>
                <p className="text-xs font-semibold text-gray-900 leading-tight mb-1">{r.name}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />{r.usageCount} uses
                  </span>
                  <Button size="sm" variant="ghost" className="h-6 text-xs p-1 gap-1"
                    onClick={() => handleCopy(r.id, r.url)}>
                    {copiedId === r.id ? <Check className="h-3 w-3 text-green-600" /> : <Share2 className="h-3 w-3" />}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search resources by name, description, or tag…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
              <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Resource Name (A–Z)</SelectItem>
                <SelectItem value="usageCount">Usage Count (High–Low)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {RESOURCES.length}</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Category", value: filterCategory, set: setFilterCategory,
              options: [["all","All Categories"],["Account Setup","Account Setup"],["Billing","Billing"],["Troubleshooting","Troubleshooting"],["Emergency","Emergency"],["Features","Features"],["Onboarding","Onboarding"]] },
            { label: "Type", value: filterType, set: setFilterType,
              options: [["all","All Types"],["guide","Guide"],["faq","FAQ"],["template","Template"],["video","Video"]] },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{f.label}:</span>
              <Select value={f.value} onValueChange={f.set}>
                <SelectTrigger className={`h-8 text-xs w-40 ${f.value !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}><SelectValue /></SelectTrigger>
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
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Resource Name" /></th>
              <th className="px-4 py-3 text-left font-semibold">Category</th>
              <th className="px-4 py-3 text-left font-semibold">Description</th>
              <th className="px-4 py-3 text-left font-semibold"><SortBtn col="usageCount" label="Usage Count" /></th>
              <th className="px-4 py-3 text-left font-semibold">Last Shared</th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400">No resources match your filters.</td></tr>
            ) : filtered.map(r => {
              const cfg = categoryConfig[r.category];
              const Icon = cfg.icon;
              return (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${cfg.bg} shrink-0`}>
                        <Icon className={`h-3.5 w-3.5 ${cfg.color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{r.name}</p>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          <Badge className={`text-xs border-0 ${typeConfig[r.type]}`}>{r.type}</Badge>
                          {r.tags.slice(0, 2).map(tag => (
                            <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-xs">{r.category}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-56">{r.description}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{r.usageCount}</span>
                      <div className="w-16 bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${cfg.bg.replace("-50", "-400")}`}
                          style={{ width: `${Math.min(100, (r.usageCount / 40) * 100)}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(r.lastShared).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" className="h-7 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1">
                        <Share2 className="h-3 w-3" /> Share
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                        onClick={() => handleCopy(r.id, r.url)}>
                        {copiedId === r.id ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
          Showing {filtered.length} resource{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
