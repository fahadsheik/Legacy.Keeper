"use client";

import { useState, useMemo } from "react";
import { EmergencyTabs } from "./emergency-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Search, ArrowUpDown, ChevronUp, ChevronDown,
  CheckCircle2, XCircle, Info, Send, Copy, Check,
  Edit2, Eye, TrendingUp, FileText, X, Save,
} from "lucide-react";

export type TemplatePurpose = "Approve" | "Request Info" | "Deny" | "Escalate" | "General";

export interface ContactTemplate {
  id: string;
  name: string;
  purpose: TemplatePurpose;
  subject: string;
  body: string;
  usageCount: number;
  lastUsed: string;
  tags: string[];
  channel: "email" | "sms" | "both";
}

const TEMPLATES: ContactTemplate[] = [
  {
    id: "t01", name: "Emergency Access Grant",
    purpose: "Approve", subject: "Emergency Access Approved — Legacy Keeper",
    body: `Dear {requestor_name},\n\nWe have reviewed your emergency access request (Ref: {request_id}) and are pleased to inform you that access has been approved.\n\nYou can now access the account of {user_name} by logging in with your registered credentials at https://legacykeeper.in.\n\nAccess has been granted for: {access_scope}\nValid until: {expiry_date}\n\nIf you have any questions, please contact our support team.\n\nWarm regards,\nLegacy Keeper Support Team`,
    usageCount: 25, lastUsed: "2025-04-28", tags: ["emergency", "approve", "access"], channel: "email",
  },
  {
    id: "t02", name: "Info Request — Missing Documents",
    purpose: "Request Info", subject: "Action Required: Documents Needed for Emergency Access",
    body: `Dear {requestor_name},\n\nThank you for submitting your emergency access request (Ref: {request_id}).\n\nTo proceed with verification, we require the following documents:\n\n{missing_documents}\n\nPlease upload these documents at your earliest convenience via the link below:\nhttps://legacykeeper.in/emergency/upload/{request_id}\n\nYour request will be processed within 2 hours of receiving all required documents.\n\nIf you need assistance, please reply to this email.\n\nRegards,\nLegacy Keeper Support Team`,
    usageCount: 18, lastUsed: "2025-04-27", tags: ["info", "documents", "missing"], channel: "email",
  },
  {
    id: "t03", name: "Emergency Access Denied",
    purpose: "Deny", subject: "Emergency Access Request — Unable to Process",
    body: `Dear {requestor_name},\n\nWe have carefully reviewed your emergency access request (Ref: {request_id}) for the account of {user_name}.\n\nUnfortunately, we are unable to grant access at this time due to the following reason:\n\n{denial_reason}\n\nIf you believe this decision is incorrect, you may appeal by contacting our legal team at legal@legacykeeper.in or by submitting a formal request with additional documentation.\n\nWe understand this may be a difficult time and apologize for any inconvenience.\n\nRegards,\nLegacy Keeper Support Team`,
    usageCount: 8, lastUsed: "2025-04-26", tags: ["deny", "rejection"], channel: "email",
  },
  {
    id: "t04", name: "Escalation Notice",
    purpose: "Escalate", subject: "Your Request Has Been Escalated — Legacy Keeper",
    body: `Dear {requestor_name},\n\nYour emergency access request (Ref: {request_id}) has been escalated to our senior verification team for further review.\n\nReason for escalation: {escalation_reason}\n\nExpected response time: {expected_time}\n\nYou will receive an update via email within the specified timeframe. If this is urgent, please call our emergency helpline at +91-XXXX-XXXXXX.\n\nRegards,\nLegacy Keeper Support Team`,
    usageCount: 5, lastUsed: "2025-04-25", tags: ["escalate", "senior-team"], channel: "both",
  },
  {
    id: "t05", name: "Verification Reminder",
    purpose: "Request Info", subject: "Reminder: Pending Documents for Emergency Access",
    body: `Dear {requestor_name},\n\nThis is a reminder that your emergency access request (Ref: {request_id}) is still pending due to missing documents.\n\nWe sent a request for additional information on {previous_request_date}. If we do not receive the required documents within 24 hours, your request may be closed.\n\nRequired documents: {missing_documents}\n\nUpload here: https://legacykeeper.in/emergency/upload/{request_id}\n\nRegards,\nLegacy Keeper Support Team`,
    usageCount: 12, lastUsed: "2025-04-27", tags: ["reminder", "documents", "pending"], channel: "both",
  },
  {
    id: "t06", name: "Access Granted — Limited Scope",
    purpose: "Approve", subject: "Partial Emergency Access Approved — Legacy Keeper",
    body: `Dear {requestor_name},\n\nYour emergency access request (Ref: {request_id}) has been partially approved.\n\nYou have been granted access to the following sections only:\n{access_scope}\n\nPlease note that access to other sections requires additional verification. Contact us if you need broader access.\n\nAccess valid until: {expiry_date}\n\nRegards,\nLegacy Keeper Support Team`,
    usageCount: 9, lastUsed: "2025-04-26", tags: ["partial", "approve", "limited"], channel: "email",
  },
  {
    id: "t07", name: "General Support Response",
    purpose: "General", subject: "Re: Your Support Request — Legacy Keeper",
    body: `Dear {user_name},\n\nThank you for reaching out to Legacy Keeper Support.\n\nWe have received your request and our team is reviewing it. You can expect a response within {response_time}.\n\nYour reference number is: {request_id}\n\nIf you have any additional information to share, please reply to this email.\n\nBest regards,\nLegacy Keeper Support Team`,
    usageCount: 31, lastUsed: "2025-04-28", tags: ["general", "acknowledgement"], channel: "email",
  },
];

const purposeConfig: Record<TemplatePurpose, { badge: string; icon: React.ElementType; color: string }> = {
  "Approve":      { badge: "bg-green-100 text-green-700",  icon: CheckCircle2, color: "text-green-600" },
  "Request Info": { badge: "bg-purple-100 text-purple-700",icon: Info,         color: "text-purple-600" },
  "Deny":         { badge: "bg-red-100 text-red-700",      icon: XCircle,      color: "text-red-600" },
  "Escalate":     { badge: "bg-orange-100 text-orange-700",icon: TrendingUp,   color: "text-orange-600" },
  "General":      { badge: "bg-blue-100 text-blue-700",    icon: FileText,     color: "text-blue-600" },
};

type SortKey = "name" | "usageCount";

export function ContactTemplatesClient() {
  const [templates, setTemplates] = useState<ContactTemplate[]>(TEMPLATES);
  const [sortKey, setSortKey] = useState<SortKey>("usageCount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterPurpose, setFilterPurpose] = useState("all");
  const [filterChannel, setFilterChannel] = useState("all");
  const [search, setSearch] = useState("");
  const [activeTemplate, setActiveTemplate] = useState<ContactTemplate | null>(null);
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
      list = list.filter(t => t.name.toLowerCase().includes(q) || t.purpose.toLowerCase().includes(q) || t.tags.some(tag => tag.includes(q)));
    }
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : a.usageCount;
      const bv = sortKey === "name" ? b.name : b.usageCount;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [templates, filterPurpose, filterChannel, search, sortKey, sortDir]);

  const openTemplate = (t: ContactTemplate) => {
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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Contact Templates</h1>
        <p className="text-sm text-gray-500 mt-0.5">Pre-built templates for emergency handling communications</p>
      </div>

      <EmergencyTabs />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Total Templates", value: templates.length,                                                  color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Approve",         value: templates.filter(t => t.purpose === "Approve").length,             color: "text-green-600",  bg: "bg-green-50" },
          { label: "Request Info",    value: templates.filter(t => t.purpose === "Request Info").length,        color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Deny",            value: templates.filter(t => t.purpose === "Deny").length,                color: "text-red-600",    bg: "bg-red-50" },
          { label: "Total Uses",      value: templates.reduce((s, t) => s + t.usageCount, 0),                  color: "text-amber-600",  bg: "bg-amber-50" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <FileText className={`h-4 w-4 ${s.color}`} />
              </div>
              <div>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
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
                <Input placeholder="Search templates by name, purpose, or tag…" className="pl-8 h-8 text-sm"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sort:</span>
                <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
                  <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Template Name (A–Z)</SelectItem>
                    <SelectItem value="usageCount">Usage Count (High–Low)</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-8 w-8 p-0"
                  onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}>
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </Button>
              </div>
              <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {templates.length}</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: "Purpose", value: filterPurpose, set: setFilterPurpose,
                  options: [["all","All Purposes"],["Approve","Approve"],["Request Info","Request Info"],["Deny","Deny"],["Escalate","Escalate"],["General","General"]] },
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
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Template Name" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Purpose</th>
                  <th className="px-4 py-3 text-left font-semibold">Last Used</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="usageCount" label="Usage Count" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-400">No templates match your filters.</td></tr>
                ) : filtered.map(t => {
                  const pCfg = purposeConfig[t.purpose];
                  const PIcon = pCfg.icon;
                  const isActive = activeTemplate?.id === t.id;
                  return (
                    <tr key={t.id} className={`hover:bg-gray-50 transition-colors cursor-pointer ${isActive ? "bg-blue-50" : ""}`}
                      onClick={() => openTemplate(t)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <PIcon className={`h-4 w-4 ${pCfg.color} shrink-0`} />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {t.tags.slice(0, 2).map(tag => (
                                <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`text-xs border-0 ${pCfg.badge}`}>{t.purpose}</Badge>
                        <p className="text-xs text-muted-foreground mt-0.5 capitalize">{t.channel}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(t.lastUsed).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-gray-900">{t.usageCount}</span>
                          <div className="w-14 bg-gray-100 rounded-full h-1.5">
                            <div className="h-1.5 rounded-full bg-[#0f4c75]/40"
                              style={{ width: `${Math.min(100, (t.usageCount / 35) * 100)}%` }} />
                          </div>
                        </div>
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

        {/* Right — preview / customize panel */}
        <div className="space-y-3">
          {activeTemplate ? (
            <div className="bg-white border rounded-xl overflow-hidden">
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
                <div className="flex items-center gap-2">
                  {(() => { const PIcon = purposeConfig[activeTemplate.purpose].icon; return <PIcon className={`h-4 w-4 ${purposeConfig[activeTemplate.purpose].color}`} />; })()}
                  <span className="text-sm font-semibold text-gray-900 truncate">{activeTemplate.name}</span>
                </div>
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
                <Badge className={`text-xs border-0 ${purposeConfig[activeTemplate.purpose].badge}`}>
                  {activeTemplate.purpose}
                </Badge>

                {/* Subject */}
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Subject</Label>
                  {editMode
                    ? <Input value={editSubject} onChange={e => setEditSubject(e.target.value)} className="h-8 text-sm" />
                    : <p className="text-sm font-medium text-gray-800 bg-gray-50 rounded-lg px-3 py-2 border">{editSubject}</p>}
                </div>

                {/* Body */}
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Message Body</Label>
                  {editMode
                    ? <Textarea value={editBody} onChange={e => setEditBody(e.target.value)} rows={14} className="text-xs font-mono" />
                    : <pre className="text-xs text-gray-700 bg-gray-50 rounded-lg p-3 border whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">{editBody}</pre>}
                </div>

                {/* Variables hint */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-2">
                  <p className="text-xs font-semibold text-amber-700 mb-1">Template Variables</p>
                  <div className="flex flex-wrap gap-1">
                    {["{requestor_name}", "{user_name}", "{request_id}", "{access_scope}", "{expiry_date}", "{missing_documents}", "{denial_reason}"].map(v => (
                      <span key={v} className="text-xs bg-white border border-amber-200 text-amber-700 px-1.5 py-0.5 rounded font-mono">{v}</span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {editMode && (
                    <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs">
                      <Save className="h-3.5 w-3.5" /> Save Changes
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
              <p className="text-sm text-muted-foreground">Select a template from the table to preview, customize, and send it</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
