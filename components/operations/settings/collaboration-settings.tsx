"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, CheckCircle2, UserPlus, Trash2, Shield } from "lucide-react";

interface TeamMember { id: string; name: string; email: string; role: string; access: string; status: "active" | "inactive"; }

const TEAM: TeamMember[] = [
  { id: "tm1", name: "Riya Kapoor",  email: "riya@legacykeeper.in",  role: "Operations Manager", access: "Full",    status: "active" },
  { id: "tm2", name: "Karan Mehta",  email: "karan@legacykeeper.in", role: "Campaign Manager",   access: "Limited", status: "active" },
  { id: "tm3", name: "Amit Tiwari",  email: "amit@legacykeeper.in",  role: "Affiliate Manager",  access: "Limited", status: "active" },
  { id: "tm4", name: "Divya Sharma", email: "divya@legacykeeper.in", role: "Analyst",             access: "Read",    status: "inactive" },
];

export function CollaborationSettings() {
  const [team, setTeam] = useState<TeamMember[]>(TEAM);
  const [approvalRequired, setApprovalRequired] = useState(true);
  const [auditLog, setAuditLog] = useState(true);
  const [twoPersonRule, setTwoPersonRule] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleStatus = (id: string) =>
    setTeam(prev => prev.map(m => m.id === id ? { ...m, status: m.status === "active" ? "inactive" : "active" } : m));

  const remove = (id: string) => setTeam(prev => prev.filter(m => m.id !== id));

  const accessColor: Record<string, string> = {
    Full:    "bg-purple-100 text-purple-700",
    Limited: "bg-blue-100 text-blue-700",
    Read:    "bg-gray-100 text-gray-600",
  };

  return (
    <div className="space-y-4">
      {/* Team members */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Team Members</CardTitle>
            <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90">
              <UserPlus className="h-3.5 w-3.5" /> Add Member
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-semibold">Member</th>
                <th className="px-4 py-3 text-left font-semibold">Role</th>
                <th className="px-4 py-3 text-left font-semibold">Access Level</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {team.map(m => (
                <tr key={m.id} className={`hover:bg-gray-50 ${m.status === "inactive" ? "opacity-60" : ""}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#0a2642] text-white text-xs flex items-center justify-center font-bold shrink-0">{m.name[0]}</div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{m.role}</td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 ${accessColor[m.access]}`}>{m.access}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Switch checked={m.status === "active"} onCheckedChange={() => toggleStatus(m.id)} />
                      <Badge className={`text-xs border-0 ${m.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {m.status === "active" ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" className="h-7 text-xs">Edit</Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-600" onClick={() => remove(m.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Governance */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#0a2642]" /> Governance & Approval Rules
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "Require Approval for Campaign Launch",  desc: "All campaigns need manager approval before going live", val: approvalRequired, set: setApprovalRequired },
            { label: "Enable Audit Log",                      desc: "Track all actions taken by team members",              val: auditLog,          set: setAuditLog },
            { label: "Two-Person Rule for Payouts",           desc: "Commission payouts require two approvals",             val: twoPersonRule,     set: setTwoPersonRule },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">{s.label}</p>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
              <Switch checked={s.val} onCheckedChange={s.set} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Button size="sm" className="bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1.5" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}>
        {saved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</> : <><Save className="h-3.5 w-3.5" /> Save Settings</>}
      </Button>
    </div>
  );
}
