"use client";

import { useState, useMemo } from "react";
import { UserSupportTabs } from "./user-support-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  RefreshCw, Clock, Mail, ArrowUpDown, CreditCard, Lock,
  Search, ChevronUp, ChevronDown, Play, ArrowUpDown as SortIcon,
  CheckCircle2, X, Zap,
} from "lucide-react";

interface ActionType {
  id: string;
  type: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  todayCount: number;
  totalCount: number;
  avgTime: string;
  requiresEmail: boolean;
  requiresUserId: boolean;
  fields?: { label: string; placeholder: string; key: string }[];
}

const ACTION_TYPES: ActionType[] = [
  {
    id: "password_reset",   type: "Password Reset",       description: "Send password reset link to user email",
    icon: RefreshCw,  color: "text-blue-600",   bg: "bg-blue-50",
    todayCount: 12, totalCount: 284, avgTime: "2m",
    requiresEmail: true, requiresUserId: false,
    fields: [{ label: "User Email", placeholder: "user@example.com", key: "email" }],
  },
  {
    id: "trial_extension",  type: "Trial Extension",      description: "Extend user trial period by specified days",
    icon: Clock,      color: "text-amber-600",  bg: "bg-amber-50",
    todayCount: 8, totalCount: 142, avgTime: "3m",
    requiresEmail: true, requiresUserId: true,
    fields: [
      { label: "User Email", placeholder: "user@example.com", key: "email" },
      { label: "Extend by (days)", placeholder: "7", key: "days" },
    ],
  },
  {
    id: "verification_resend", type: "Verification Resend", description: "Resend email verification link",
    icon: Mail,       color: "text-green-600",  bg: "bg-green-50",
    todayCount: 15, totalCount: 310, avgTime: "1m",
    requiresEmail: true, requiresUserId: false,
    fields: [{ label: "User Email", placeholder: "user@example.com", key: "email" }],
  },
  {
    id: "plan_change",      type: "Plan Changes",         description: "Upgrade or downgrade user subscription plan",
    icon: CreditCard, color: "text-purple-600", bg: "bg-purple-50",
    todayCount: 5, totalCount: 98, avgTime: "5m",
    requiresEmail: true, requiresUserId: true,
    fields: [
      { label: "User Email", placeholder: "user@example.com", key: "email" },
      { label: "New Plan", placeholder: "paid / basic / trial", key: "plan" },
    ],
  },
  {
    id: "reset_2fa",        type: "Reset 2FA",            description: "Clear two-factor authentication for user",
    icon: Lock,       color: "text-red-600",    bg: "bg-red-50",
    todayCount: 4, totalCount: 67, avgTime: "3m",
    requiresEmail: true, requiresUserId: true,
    fields: [
      { label: "User Email", placeholder: "user@example.com", key: "email" },
      { label: "Reason", placeholder: "User lost access to authenticator", key: "reason" },
    ],
  },
  {
    id: "send_communication", type: "Send Communication", description: "Send a direct message or notification to user",
    icon: Mail,       color: "text-indigo-600", bg: "bg-indigo-50",
    todayCount: 9, totalCount: 201, avgTime: "4m",
    requiresEmail: true, requiresUserId: false,
    fields: [
      { label: "User Email", placeholder: "user@example.com", key: "email" },
      { label: "Subject", placeholder: "Regarding your account", key: "subject" },
      { label: "Message", placeholder: "Type your message here…", key: "message" },
    ],
  },
];

type SortKey = "type" | "todayCount";

interface ActionLog {
  id: string; actionType: string; user: string; time: string; status: "success" | "failed";
}

const RECENT_LOGS: ActionLog[] = [
  { id: "1", actionType: "Password Reset",       user: "priya@example.com",  time: "10m ago", status: "success" },
  { id: "2", actionType: "Verification Resend",  user: "rahul@example.com",  time: "22m ago", status: "success" },
  { id: "3", actionType: "Trial Extension",      user: "ananya@example.com", time: "45m ago", status: "success" },
  { id: "4", actionType: "Plan Changes",         user: "vikram@example.com", time: "1h ago",  status: "failed" },
  { id: "5", actionType: "Reset 2FA",            user: "meera@example.com",  time: "2h ago",  status: "success" },
];

export function QuickActionsClient() {
  const [sortKey, setSortKey] = useState<SortKey>("todayCount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterType, setFilterType] = useState("all");
  const [filterDate, setFilterDate] = useState("today");
  const [search, setSearch] = useState("");
  const [activeAction, setActiveAction] = useState<ActionType | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [executing, setExecuting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const filtered = useMemo(() => {
    let list = [...ACTION_TYPES];
    if (filterType !== "all") list = list.filter(a => a.id === filterType);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(a => a.type.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "type" ? a.type : a.todayCount;
      const bv = sortKey === "type" ? b.type : b.todayCount;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filterType, search, sortKey, sortDir]);

  const handleExecute = async () => {
    setExecuting(true);
    await new Promise(r => setTimeout(r, 1200));
    setExecuting(false);
    setSuccessMsg(`${activeAction?.type} executed successfully.`);
    setTimeout(() => { setSuccessMsg(""); setActiveAction(null); setFormValues({}); }, 2500);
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
        <h1 className="text-2xl font-bold text-gray-900">Quick Actions</h1>
        <p className="text-sm text-gray-500 mt-0.5">Common support actions — execute directly from here</p>
      </div>

      <UserSupportTabs />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Actions Today",    value: ACTION_TYPES.reduce((s, a) => s + a.todayCount, 0), color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "Most Used",        value: "Verification Resend",                               color: "text-green-600",  bg: "bg-green-50", isText: true },
          { label: "Avg Action Time",  value: "3m",                                                color: "text-amber-600",  bg: "bg-amber-50", isText: true },
          { label: "Success Rate",     value: "96%",                                               color: "text-purple-600", bg: "bg-purple-50", isText: true },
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
        {/* Left — action table */}
        <div className="lg:col-span-2 space-y-3">
          {/* Filters */}
          <div className="bg-white border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search actions…" className="pl-8 h-8 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sort:</span>
                <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
                  <SelectTrigger className="h-8 text-xs w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="type">Action Type (A–Z)</SelectItem>
                    <SelectItem value="todayCount">Frequency (High–Low)</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}>
                  <SortIcon className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">Action Type:</span>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className={`h-8 text-xs w-44 ${filterType !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Actions</SelectItem>
                    {ACTION_TYPES.map(a => <SelectItem key={a.id} value={a.id}>{a.type}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">Date:</span>
                <Select value={filterDate} onValueChange={setFilterDate}>
                  <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="type" label="Action Type" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Description</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="todayCount" label="Frequency (Today)" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Avg Time</th>
                  <th className="px-4 py-3 text-left font-semibold">Execute</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(action => {
                  const Icon = action.icon;
                  return (
                    <tr key={action.id} className={`hover:bg-gray-50 transition-colors ${activeAction?.id === action.id ? "bg-blue-50" : ""}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg ${action.bg}`}>
                            <Icon className={`h-3.5 w-3.5 ${action.color}`} />
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{action.type}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground max-w-48">{action.description}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-gray-900">{action.todayCount}</span>
                          <div className="flex-1 bg-gray-100 rounded-full h-1.5 w-16">
                            <div className={`h-1.5 rounded-full ${action.bg.replace("bg-", "bg-").replace("-50", "-400")}`}
                              style={{ width: `${Math.min(100, (action.todayCount / 20) * 100)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{action.avgTime}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" className="h-7 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1"
                          onClick={() => { setActiveAction(action); setFormValues({}); }}>
                          <Play className="h-3 w-3" /> Run
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
              {filtered.length} action{filtered.length !== 1 ? "s" : ""}
            </div>
          </div>
        </div>

        {/* Right — execute panel + recent log */}
        <div className="space-y-4">
          {/* Execute panel */}
          <div className="bg-white border rounded-xl p-4">
            {successMsg ? (
              <div className="flex flex-col items-center justify-center py-6 gap-3">
                <CheckCircle2 className="h-10 w-10 text-green-500" />
                <p className="text-sm font-semibold text-green-700 text-center">{successMsg}</p>
              </div>
            ) : activeAction ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${activeAction.bg}`}>
                      <activeAction.icon className={`h-4 w-4 ${activeAction.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{activeAction.type}</p>
                      <p className="text-xs text-muted-foreground">{activeAction.description}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setActiveAction(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-3">
                  {activeAction.fields?.map(field => (
                    <div key={field.key} className="space-y-1">
                      <Label className="text-xs">{field.label}</Label>
                      {field.key === "message" ? (
                        <Textarea placeholder={field.placeholder} rows={3} className="text-sm"
                          value={formValues[field.key] || ""}
                          onChange={e => setFormValues(v => ({ ...v, [field.key]: e.target.value }))} />
                      ) : (
                        <Input placeholder={field.placeholder} className="h-8 text-sm"
                          value={formValues[field.key] || ""}
                          onChange={e => setFormValues(v => ({ ...v, [field.key]: e.target.value }))} />
                      )}
                    </div>
                  ))}
                </div>

                <Button className="w-full bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-2" disabled={executing} onClick={handleExecute}>
                  {executing ? <><RefreshCw className="h-4 w-4 animate-spin" /> Executing…</> : <><Play className="h-4 w-4" /> Execute {activeAction.type}</>}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
                <Zap className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">Select an action from the table to execute it</p>
              </div>
            )}
          </div>

          {/* Recent log */}
          <div className="bg-white border rounded-xl p-4">
            <p className="text-sm font-semibold mb-3">Recent Actions</p>
            <div className="space-y-2">
              {RECENT_LOGS.map(log => (
                <div key={log.id} className="flex items-center justify-between gap-2 py-1.5 border-b last:border-0">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{log.actionType}</p>
                    <p className="text-xs text-muted-foreground truncate">{log.user}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground">{log.time}</span>
                    <Badge className={`text-xs border-0 ${log.status === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {log.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
