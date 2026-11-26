"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Edit2, Plus, Download, Trash2, Save, CheckCircle2 } from "lucide-react";

interface Workflow {
  id: string; name: string; trigger: string; action: string;
  status: boolean; priority: "high" | "medium" | "low"; lastUpdated: string;
}

const INITIAL: Workflow[] = [
  { id: "w1", name: "Trial Conversion Workflow",  trigger: "Trial expiry < 3 days",    action: "Send conversion email + assign campaign", status: true,  priority: "high",   lastUpdated: "Apr 20, 2025" },
  { id: "w2", name: "Campaign Approval",           trigger: "New campaign submitted",    action: "Notify ops manager for review",           status: true,  priority: "high",   lastUpdated: "Apr 18, 2025" },
  { id: "w3", name: "Affiliate Onboarding",        trigger: "New affiliate application", action: "Send welcome kit + assign referral code",  status: false, priority: "medium", lastUpdated: "Apr 15, 2025" },
  { id: "w4", name: "Commission Auto-Payout",      trigger: "Month end",                 action: "Process pending commissions via UPI",      status: true,  priority: "medium", lastUpdated: "Apr 10, 2025" },
];

const priorityConfig = {
  high:   "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low:    "bg-gray-100 text-gray-600",
};

export function WorkflowConfig() {
  const [workflows, setWorkflows] = useState<Workflow[]>(INITIAL);
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortKey, setSortKey] = useState<"name" | "lastUpdated">("lastUpdated");
  const [saved, setSaved] = useState(false);

  const toggle = (id: string) =>
    setWorkflows(prev => prev.map(w => w.id === id ? { ...w, status: !w.status } : w));

  const remove = (id: string) =>
    setWorkflows(prev => prev.filter(w => w.id !== id));

  const addNew = () => {
    setWorkflows(prev => [{
      id: Date.now().toString(), name: "New Workflow", trigger: "Select trigger",
      action: "Select action", status: false, priority: "medium",
      lastUpdated: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    }, ...prev]);
  };

  const filtered = workflows
    .filter(w => filterStatus === "all" || (filterStatus === "enabled") === w.status)
    .sort((a, b) => sortKey === "name" ? a.name.localeCompare(b.name) : b.lastUpdated.localeCompare(a.lastUpdated));

  const active = workflows.filter(w => w.status).length;

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Workflows", value: workflows.length, color: "text-blue-600" },
          { label: "Active",          value: active,           color: "text-green-600" },
          { label: "Last Updated",    value: "Apr 20",         color: "text-purple-600" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-3">
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90" onClick={addNew}>
          <Plus className="h-3.5 w-3.5" /> Add New Workflow
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Edit2 className="h-3.5 w-3.5" /> Edit Workflow
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Download className="h-3.5 w-3.5" /> Export Workflow Settings
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 bg-white border rounded-xl p-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as any)}>
            <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Workflow Name (A–Z)</SelectItem>
              <SelectItem value="lastUpdated">Last Updated (Recent)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Status:</span>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className={`h-8 text-xs w-32 ${filterStatus !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="enabled">Enabled</SelectItem>
              <SelectItem value="disabled">Disabled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground ml-auto">{filtered.length} workflows</span>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 text-left font-semibold">Workflow Name</th>
              <th className="px-4 py-3 text-left font-semibold">Trigger</th>
              <th className="px-4 py-3 text-left font-semibold">Action</th>
              <th className="px-4 py-3 text-left font-semibold">Priority</th>
              <th className="px-4 py-3 text-left font-semibold">Status</th>
              <th className="px-4 py-3 text-left font-semibold">Last Updated</th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(w => (
              <tr key={w.id} className={`hover:bg-gray-50 transition-colors ${!w.status ? "opacity-60" : ""}`}>
                <td className="px-4 py-3 font-semibold text-gray-900">{w.name}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{w.trigger}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{w.action}</td>
                <td className="px-4 py-3">
                  <Badge className={`text-xs border-0 capitalize ${priorityConfig[w.priority]}`}>{w.priority}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Switch checked={w.status} onCheckedChange={() => toggle(w.id)} />
                    <Badge className={`text-xs border-0 ${w.status ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {w.status ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{w.lastUpdated}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" className="h-7 text-xs"><Edit2 className="h-3 w-3" /></Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-600" onClick={() => remove(w.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">{filtered.length} workflow{filtered.length !== 1 ? "s" : ""}</div>
      </div>

      <Button size="sm" className="bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1.5" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}>
        {saved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</> : <><Save className="h-3.5 w-3.5" /> Save Changes</>}
      </Button>
    </div>
  );
}
