"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Plus, Trash2, CheckCircle2 } from "lucide-react";

interface Workflow {
  id: string; name: string; trigger: string; action: string;
  priority: "high" | "medium" | "low"; status: boolean; lastUpdated: string;
}

const INITIAL: Workflow[] = [
  { id: "w1", name: "Ticket Assignment",      trigger: "New ticket received",       action: "Auto-assign to available agent", priority: "high",   status: true,  lastUpdated: "Apr 20, 2025" },
  { id: "w2", name: "SLA Breach Escalation",  trigger: "SLA < 15 min",              action: "Escalate to senior agent",      priority: "high",   status: true,  lastUpdated: "Apr 18, 2025" },
  { id: "w3", name: "Auto-Response",          trigger: "Ticket created",            action: "Send acknowledgement email",    priority: "medium", status: true,  lastUpdated: "Apr 15, 2025" },
  { id: "w4", name: "Inactivity Alert",       trigger: "No response for 2 hours",   action: "Send reminder to agent",        priority: "medium", status: false, lastUpdated: "Apr 10, 2025" },
  { id: "w5", name: "CSAT Request",           trigger: "Ticket resolved",           action: "Send CSAT survey to user",      priority: "low",    status: true,  lastUpdated: "Apr 12, 2025" },
];

const priorityConfig = {
  high:   "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low:    "bg-gray-100 text-gray-600",
};

export function WorkflowCustomization() {
  const [workflows, setWorkflows] = useState<Workflow[]>(INITIAL);
  const [saved, setSaved] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");

  const toggle = (id: string) =>
    setWorkflows(prev => prev.map(w => w.id === id ? { ...w, status: !w.status } : w));

  const remove = (id: string) =>
    setWorkflows(prev => prev.filter(w => w.id !== id));

  const addNew = () => {
    const newW: Workflow = {
      id: Date.now().toString(), name: "New Workflow", trigger: "Select trigger",
      action: "Select action", priority: "medium", status: false,
      lastUpdated: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    };
    setWorkflows(prev => [newW, ...prev]);
  };

  const filtered = filterStatus === "all" ? workflows : workflows.filter(w => (filterStatus === "enabled") === w.status);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Workflow Customization</CardTitle>
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="enabled">Enabled</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" className="text-xs gap-1.5 bg-[#0f4c75] hover:bg-[#0f4c75]/90" onClick={addNew}>
                <Plus className="h-3.5 w-3.5" /> Add Workflow
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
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
                      <Button size="sm" variant="outline" className="h-7 text-xs">Edit</Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-600" onClick={() => remove(w.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
            {filtered.length} workflow{filtered.length !== 1 ? "s" : ""}
          </div>
        </CardContent>
      </Card>
      <Button size="sm" className="bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}>
        {saved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</> : <><Save className="h-3.5 w-3.5" /> Save Workflows</>}
      </Button>
    </div>
  );
}
