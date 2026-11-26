"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Save, CheckCircle2, Sun, Moon, Monitor } from "lucide-react";

export function DashboardCustomization() {
  const [theme, setTheme] = useState("light");
  const [layout, setLayout] = useState("default");
  const [defaultPage, setDefaultPage] = useState("home");
  const [exportFormat, setExportFormat] = useState("csv");
  const [showCharts, setShowCharts] = useState(true);
  const [compactView, setCompactView] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState("30");
  const [saved, setSaved] = useState(false);

  const widgets = [
    { id: "kpi",       label: "KPI Cards",              enabled: true },
    { id: "charts",    label: "Charts & Visualizations", enabled: showCharts },
    { id: "campaigns", label: "Active Campaigns Widget", enabled: true },
    { id: "affiliates",label: "Top Affiliates Widget",   enabled: true },
    { id: "tasks",     label: "Task Priority Widget",    enabled: true },
    { id: "goals",     label: "Goal Tracking Widget",    enabled: true },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Theme & Layout</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Theme</Label>
            <div className="flex gap-3">
              {[{ val: "light", label: "Light", icon: Sun }, { val: "dark", label: "Dark", icon: Moon }, { val: "system", label: "System", icon: Monitor }].map(t => {
                const Icon = t.icon;
                return (
                  <button key={t.val} onClick={() => setTheme(t.val)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${theme === t.val ? "border-[#0a2642] bg-[#0a2642]/5 text-[#0a2642]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    <Icon className="h-4 w-4" />{t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Dashboard Layout</Label>
              <Select value={layout} onValueChange={setLayout}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="compact">Compact</SelectItem>
                  <SelectItem value="wide">Wide</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Default Landing Page</Label>
              <Select value={defaultPage} onValueChange={setDefaultPage}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="home">Dashboard Home</SelectItem>
                  <SelectItem value="campaigns">Active Campaigns</SelectItem>
                  <SelectItem value="users">User Management</SelectItem>
                  <SelectItem value="reports">Reports</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Default Export Format</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Auto-Refresh Interval</Label>
              <Select value={refreshInterval} onValueChange={setRefreshInterval} disabled={!autoRefresh}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 seconds</SelectItem>
                  <SelectItem value="30">30 seconds</SelectItem>
                  <SelectItem value="60">1 minute</SelectItem>
                  <SelectItem value="300">5 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: "Show Charts & Visualizations", val: showCharts, set: setShowCharts },
              { label: "Compact Table View",           val: compactView, set: setCompactView },
              { label: "Auto-Refresh Data",            val: autoRefresh, set: setAutoRefresh },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between p-3 border rounded-lg">
                <p className="text-sm font-medium">{s.label}</p>
                <Switch checked={s.val} onCheckedChange={s.set} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Dashboard Widgets</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          {widgets.map(w => (
            <div key={w.id} className="flex items-center justify-between p-3 border rounded-lg">
              <p className="text-sm font-medium">{w.label}</p>
              <Switch defaultChecked={w.enabled} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Button size="sm" className="bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1.5" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}>
        {saved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</> : <><Save className="h-3.5 w-3.5" /> Save Preferences</>}
      </Button>
    </div>
  );
}
