"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Save, CheckCircle2, Monitor, Moon, Sun } from "lucide-react";

export function InterfacePersonalization() {
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("comfortable");
  const [defaultTab, setDefaultTab] = useState("open");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showAvatars, setShowAvatars] = useState(true);
  const [compactTable, setCompactTable] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState("30");
  const [availability, setAvailability] = useState("online");
  const [autoResponse, setAutoResponse] = useState(false);
  const [autoResponseMsg, setAutoResponseMsg] = useState("I'm currently unavailable. I'll respond as soon as possible.");
  const [saved, setSaved] = useState(false);

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="space-y-4">
      {/* Availability */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Availability Status</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            {[
              { val: "online",  label: "Online",  color: "bg-green-500" },
              { val: "busy",    label: "Busy",    color: "bg-amber-500" },
              { val: "away",    label: "Away",    color: "bg-gray-400" },
              { val: "offline", label: "Offline", color: "bg-red-500" },
            ].map(s => (
              <button key={s.val} onClick={() => setAvailability(s.val)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${availability === s.val ? "border-[#0f4c75] bg-[#0f4c75]/5 text-[#0f4c75]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                <div className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <p className="text-sm font-medium">Auto-Response When Away</p>
              <p className="text-xs text-muted-foreground">Send automatic reply when status is Away or Offline</p>
            </div>
            <Switch checked={autoResponse} onCheckedChange={setAutoResponse} />
          </div>
          {autoResponse && (
            <textarea value={autoResponseMsg} onChange={e => setAutoResponseMsg(e.target.value)} rows={3}
              className="w-full text-sm border rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-[#0f4c75]/30" />
          )}
        </CardContent>
      </Card>

      {/* Theme & Display */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Theme & Display</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Theme</Label>
            <div className="flex gap-3">
              {[
                { val: "light", label: "Light", icon: Sun },
                { val: "dark",  label: "Dark",  icon: Moon },
                { val: "system",label: "System",icon: Monitor },
              ].map(t => {
                const Icon = t.icon;
                return (
                  <button key={t.val} onClick={() => setTheme(t.val)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${theme === t.val ? "border-[#0f4c75] bg-[#0f4c75]/5 text-[#0f4c75]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    <Icon className="h-4 w-4" />{t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Display Density</Label>
              <Select value={density} onValueChange={setDensity}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact">Compact</SelectItem>
                  <SelectItem value="comfortable">Comfortable</SelectItem>
                  <SelectItem value="spacious">Spacious</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Default Ticket Tab</Label>
              <Select value={defaultTab} onValueChange={setDefaultTab}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open Tickets</SelectItem>
                  <SelectItem value="assigned">My Assigned</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: "Collapse Sidebar by Default", val: sidebarCollapsed, set: setSidebarCollapsed },
              { label: "Show User Avatars in Tables",  val: showAvatars,      set: setShowAvatars },
              { label: "Compact Table View",           val: compactTable,     set: setCompactTable },
              { label: "Auto-Refresh Ticket Queue",    val: autoRefresh,      set: setAutoRefresh },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between p-3 border rounded-lg">
                <p className="text-sm font-medium">{s.label}</p>
                <Switch checked={s.val} onCheckedChange={s.set} />
              </div>
            ))}
          </div>

          {autoRefresh && (
            <div className="space-y-1.5">
              <Label className="text-xs">Refresh Interval</Label>
              <Select value={refreshInterval} onValueChange={setRefreshInterval}>
                <SelectTrigger className="h-8 text-sm w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">Every 15 seconds</SelectItem>
                  <SelectItem value="30">Every 30 seconds</SelectItem>
                  <SelectItem value="60">Every 1 minute</SelectItem>
                  <SelectItem value="300">Every 5 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      <Button size="sm" className="bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5" onClick={handleSave}>
        {saved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</> : <><Save className="h-3.5 w-3.5" /> Save Preferences</>}
      </Button>
    </div>
  );
}
