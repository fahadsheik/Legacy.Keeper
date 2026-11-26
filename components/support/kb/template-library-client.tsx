"use client";

import { useState, useMemo } from "react";
import { KbTabs } from "./kb-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Search, ArrowUpDown, ChevronUp, ChevronDown, Copy, Check,
  Send, Eye, Edit2, Plus, FileText, TrendingUp, X, Save,
} from "lucide-react";

export type TemplatePurpose = "Onboarding" | "Retention" | "Billing" | "Support" | "Emergency" | "Marketing";

export interface Template {
  id: string;
  title: string;
  purpose: TemplatePurpose;
  subject: string;
  body: string;
  usageCount: number;
  lastUsed: string;
  tags: string[];
  variables: string[];
  channel: "email" | "sms" | "both";
  author: string;
}

const TEMPLATES: Template[] = [
  {
    id: "TL001", title: "Welcome Email",
    purpose: "Onboarding", subject: "Welcome to Legacy Keeper — Let's Get Started!",
    body: `Hi {user_name},\n\nWelcome to Legacy Keeper! We're thrilled to have you on board.\n\nYour account is now active. Here's what you can do next:\n\n✓ Add your first document\n✓ Set up a nominee\n✓ Create your will\n✓ Invite a trustee\n\nNeed help? Our support team is here 24/7. Reply to this email or visit our Help Center.\n\nBest regards,\nThe Legacy Keeper Team`,
    usageCount: 150, lastUsed: "2025-04-28",
    tags: ["welcome", "onboarding", "new-user"],
    variables: ["{user_name}", "{account_created_date}"],
    channel: "email", author: "Marketing Team",
  },
  {
    id: "TL002", title: "Trial Expiry Reminder",
    purpose: "Retention", subject: "Your Trial Ends in {days_left} Days — Subscribe Now!",
    body: `Hi {user_name},\n\nYour 14-day free trial of Legacy Keeper ends on {trial_expiry_date}.\n\nDon't lose access to:\n• Your uploaded documents\n• Nominee and trustee settings\n• Your will and succession plans\n\nSubscribe now for just ₹1,000/year (that's only ₹83/month!).\n\n[Subscribe Now] {subscription_link}\n\nQuestions? Reply to this email.\n\nBest regards,\nLegacy Keeper Team`,
    usageCount: 128, lastUsed: "2025-04-27",
    tags: ["trial", "expiry", "retention", "conversion"],
    variables: ["{user_name}", "{days_left}", "{trial_expiry_date}", "{subscription_link}"],
    channel: "both", author: "Retention Team",
  },
  {
    id: "TL003", title: "Payment Confirmation",
    purpose: "Billing", subject: "Payment Received — Thank You!",
    body: `Hi {user_name},\n\nThank you for your payment of ₹{amount}!\n\nPayment ID: {payment_id}\nDate: {payment_date}\nPlan: {plan_name}\nValid until: {renewal_date}\n\nYour subscription is now active. You have full access to all Legacy Keeper features.\n\nView your invoice: {invoice_link}\n\nBest regards,\nLegacy Keeper Team`,
    usageCount: 95, lastUsed: "2025-04-28",
    tags: ["payment", "confirmation", "billing"],
    variables: ["{user_name}", "{amount}", "{payment_id}", "{payment_date}", "{plan_name}", "{renewal_date}", "{invoice_link}"],
    channel: "email", author: "Finance Team",
  },
  {
    id: "TL004", title: "Ticket Resolved Notification",
    purpose: "Support", subject: "Your Support Ticket Has Been Resolved",
    body: `Hi {user_name},\n\nGood news! Your support ticket (Ref: {ticket_id}) has been resolved.\n\nIssue: {issue_type}\nResolution: {resolution_summary}\n\nPlease try again and let us know if the issue persists. We're here to help!\n\nHow was your experience? Rate us: {feedback_link}\n\nBest regards,\n{agent_name}\nLegacy Keeper Support`,
    usageCount: 112, lastUsed: "2025-04-28",
    tags: ["support", "resolved", "ticket"],
    variables: ["{user_name}", "{ticket_id}", "{issue_type}", "{resolution_summary}", "{feedback_link}", "{agent_name}"],
    channel: "email", author: "Support Team",
  },
  {
    id: "TL005", title: "Nominee Invitation",
    purpose: "Onboarding", subject: "You've Been Added as a Nominee on Legacy Keeper",
    body: `Hi {nominee_name},\n\n{user_name} has added you as a nominee on their Legacy Keeper account.\n\nAs a nominee, you'll have access to their account in case of an emergency. You can accept or decline this invitation.\n\n[Accept Invitation] {invitation_link}\n\nThis invitation expires in 7 days.\n\nQuestions? Contact us at support@legacykeeper.in.\n\nBest regards,\nLegacy Keeper Team`,
    usageCount: 87, lastUsed: "2025-04-27",
    tags: ["nominee", "invitation", "onboarding"],
    variables: ["{nominee_name}", "{user_name}", "{invitation_link}"],
    channel: "email", author: "Product Team",
  },
  {
    id: "TL006", title: "Renewal Reminder",
    purpose: "Retention", subject: "Your Subscription Renews in {days_left} Days",
    body: `Hi {user_name},\n\nYour Legacy Keeper subscription renews on {renewal_date}.\n\nPlan: {plan_name}\nAmount: ₹{amount}\nPayment method: {payment_method}\n\nYour subscription will auto-renew unless you cancel. Manage your subscription: {manage_link}\n\nThank you for trusting Legacy Keeper with your family's legacy.\n\nBest regards,\nLegacy Keeper Team`,
    usageCount: 64, lastUsed: "2025-04-26",
    tags: ["renewal", "subscription", "retention"],
    variables: ["{user_name}", "{days_left}", "{renewal_date}", "{plan_name}", "{amount}", "{payment_method}", "{manage_link}"],
    channel: "email", author: "Retention Team",
  },
  {
    id: "TL007", title: "Emergency Access Approved",
    purpose: "Emergency", subject: "Emergency Access Request Approved",
    body: `Hi {requestor_name},\n\nYour emergency access request (Ref: {request_id}) for {user_name}'s account has been approved.\n\nAccess granted to: {access_scope}\nValid until: {expiry_date}\n\nLog in here: {login_link}\n\nIf you have questions, contact our support team.\n\nRegards,\nLegacy Keeper Support`,
    usageCount: 22, lastUsed: "2025-04-25",
    tags: ["emergency", "access", "approved"],
    variables: ["{requestor_name}", "{request_id}", "{user_name}", "{access_scope}", "{expiry_date}", "{login_link}"],
    channel: "email", author: "Support Team",
  },
  {
    id: "TL008", title: "Password Reset Link",
    purpose: "Support", subject: "Reset Your Legacy Keeper Password",
    body: `Hi {user_name},\n\nWe received a request to reset your password.\n\nClick the link below to set a new password:\n{reset_link}\n\nThis link expires in 30 minutes.\n\nIf you didn't request this, please ignore this email. Your password will remain unchanged.\n\nBest regards,\nLegacy Keeper Support`,
    usageCount: 203, lastUsed: "2025-04-28",
    tags: ["password", "reset", "security"],
    variables: ["{user_name}", "{reset_link}"],
    channel: "email", author: "Support Team",
  },
];

type SortKey = "title" | "usageCount";

export function TemplateLibraryClient() {
  const [templates, setTemplates] = useState<Template[]>(TEMPLATES);
  const [sortKey, setSortKey] = useState<SortKey>("usageCount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterPurpose, setFilterPurpose] = useState("all");
  const [filterChannel, setFilterChannel] = useState("all");
  const [search, setSearch] = useState("");
  const [activeTemplate, setActiveTemplate] = useState<Template | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editBody, setEditBody] = useState("");
  const [editSubject, setEditSubject] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sentId, setSentId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...templates];
    if (filterPurpose !== "all") list = list.filter(t => t.purpose === filterPurpose);
    if (filterChannel !== "all") list = list.filter(t => t.channel === filterChannel || t.channel === "both");
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t => t.title.toLowerCase().includes(q) || t.purpose.toLowerCase().includes(q) || t.tags.some(tag => tag.includes(q)));
    }
    list.sort((a, b) => {
      const av = sortKey === "title" ? a.title : a.usageCount;
      const bv = sortKey === "title" ? b.title : b.usageCount;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [templates, filterPurpose, filterChannel, search, sortKey, sortDir]);

  const openTemplate = (t: Template) => {
    setActiveTemplate(t);
    setEditBody(t.body);
    setEditSubject(t.subject);
    setEditMode(false);
  };

  const handleCopy = (id: string, body: string) => {
    navigator.clipboard.writeText(body);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSend = (id: string) => {
    setSentId(id);
    setTimeout(() => setSentId(null), 2000);
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, usageCount: t.usageCount + 1, lastUsed: new Date().toISOString().split("T")[0] } : t));
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  const purposeConfig: Record<TemplatePurpose, string> = {
    Onboarding: "bg-blue-100 text-blue-700",
    Retention:  "bg-amber-100 text-amber-700",
    Billing:    "bg-green-100 text-green-700",
    Support:    "bg-purple-100 text-purple-700",
    Emergency:  "bg-red-100 text-red-700",
    Marketing:  "bg-teal-100 text-teal-700",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Template Library</h1>
          <p className="text-sm text-gray-500 mt-0.5">Pre-built email and SMS templates for common scenarios</p>
        </div>
      </div>

      <KbTabs />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Templates", value: templates.length,                                                  color: "text-blue-600" },
          { label: "Most Used",       value: "Password Reset",                                                   color: "text-green-600" },
          { label: "Total Uses",      value: templates.reduce((s, t) => s + t.usageCount, 0),                   color: "text-amber-600" },
          { label: "Avg Uses/Template", value: Math.round(templates.reduce((s, t) => s + t.usageCount, 0) / templates.length), color: "text-purple-600" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-3">
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — table */}
        <div className="lg:col-span-2 space-y-3">
          {/* Filters */}
          <div className="bg-white border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search templates…" className="pl-8 h-8 text-sm"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sort:</span>
                <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
                  <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="title">Title (A–Z)</SelectItem>
                    <SelectItem value="usageCount">Usage Count (High–Low)</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-8 w-8 p-0"
                  onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}>
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Button size="sm" className="h-8 text-xs gap-1.5 bg-[#0f4c75] hover:bg-[#0f4c75]/90">
                <Plus className="h-3.5 w-3.5" /> Add Template
              </Button>
              <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {templates.length}</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: "Purpose", value: filterPurpose, set: setFilterPurpose,
                  options: [["all","All Purposes"],["Onboarding","Onboarding"],["Retention","Retention"],["Billing","Billing"],["Support","Support"],["Emergency","Emergency"],["Marketing","Marketing"]] },
                { label: "Channel", value: filterChannel, set: setFilterChannel,
                  options: [["all","All Channels"],["email","Email"],["sms","SMS"],["both","Both"]] },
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
                  <th className="px-4 py-3 text-left font-semibold">Template ID</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="title" label="Title" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Purpose</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="usageCount" label="Usage" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Last Used</th>
                  <th className="px-4 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400">No templates match your filters.</td></tr>
                ) : filtered.map(t => {
                  const isActive = activeTemplate?.id === t.id;
                  return (
                    <tr key={t.id} className={`hover:bg-gray-50 transition-colors cursor-pointer ${isActive ? "bg-blue-50" : ""}`}
                      onClick={() => openTemplate(t)}>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-semibold text-[#0f4c75]">{t.id}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-gray-900">{t.title}</p>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {t.tags.slice(0, 2).map(tag => (
                            <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`text-xs border-0 ${purposeConfig[t.purpose]}`}>{t.purpose}</Badge>
                        <p className="text-xs text-muted-foreground mt-0.5 capitalize">{t.channel}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-gray-900">{t.usageCount}</span>
                          <div className="w-14 bg-gray-100 rounded-full h-1.5">
                            <div className="h-1.5 rounded-full bg-[#0f4c75]/40"
                              style={{ width: `${Math.min(100, (t.usageCount / 210) * 100)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(t.lastUsed).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => openTemplate(t)}>
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                            onClick={() => handleCopy(t.id, t.body)}>
                            {copiedId === t.id ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                          </Button>
                          <Button size="sm" className="h-7 text-xs gap-1 bg-[#0f4c75] hover:bg-[#0f4c75]/90"
                            onClick={() => handleSend(t.id)}>
                            {sentId === t.id ? <Check className="h-3 w-3" /> : <Send className="h-3 w-3" />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
              {filtered.length} template{filtered.length !== 1 ? "s" : ""} · Click a row to preview and customize
            </div>
          </div>
        </div>

        {/* Right — preview panel */}
        <div className="space-y-3">
          {activeTemplate ? (
            <div className="bg-white border rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
                <span className="text-sm font-semibold text-gray-900 truncate">{activeTemplate.title}</span>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditMode(e => !e)}>
                    {editMode ? <Eye className="h-3.5 w-3.5" /> : <Edit2 className="h-3.5 w-3.5" />}
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setActiveTemplate(null)}>
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <Badge className={`text-xs border-0 ${purposeConfig[activeTemplate.purpose]}`}>{activeTemplate.purpose}</Badge>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Subject</Label>
                  {editMode
                    ? <Input value={editSubject} onChange={e => setEditSubject(e.target.value)} className="h-8 text-sm" />
                    : <p className="text-sm font-medium text-gray-800 bg-gray-50 rounded-lg px-3 py-2 border">{editSubject}</p>}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Message Body</Label>
                  {editMode
                    ? <Textarea value={editBody} onChange={e => setEditBody(e.target.value)} rows={12} className="text-xs font-mono" />
                    : <pre className="text-xs text-gray-700 bg-gray-50 rounded-lg p-3 border whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">{editBody}</pre>}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-2">
                  <p className="text-xs font-semibold text-amber-700 mb-1">Variables</p>
                  <div className="flex flex-wrap gap-1">
                    {activeTemplate.variables.map(v => (
                      <span key={v} className="text-xs bg-white border border-amber-200 text-amber-700 px-1.5 py-0.5 rounded font-mono">{v}</span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  {editMode && (
                    <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs">
                      <Save className="h-3.5 w-3.5" /> Save
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs"
                    onClick={() => handleCopy(activeTemplate.id, editBody)}>
                    {copiedId === activeTemplate.id ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === activeTemplate.id ? "Copied!" : "Copy"}
                  </Button>
                  <Button size="sm" className="flex-1 gap-1.5 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90"
                    onClick={() => handleSend(activeTemplate.id)}>
                    {sentId === activeTemplate.id ? <Check className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                    {sentId === activeTemplate.id ? "Sent!" : "Send"}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border rounded-xl p-8 flex flex-col items-center justify-center gap-3 text-center min-h-64">
              <FileText className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Select a template to preview, customize, and send</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
