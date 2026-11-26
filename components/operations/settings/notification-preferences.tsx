"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, CheckCircle2 } from "lucide-react";

interface NotifRow { id: string; type: string; status: boolean; channels: { email: boolean; sms: boolean; push: boolean }; frequency: string; }

const INITIAL: NotifRow[] = [
  { id: "n1", type: "Trial Expiry Alerts",       status: true,  channels: { email: true,  sms: true,  push: true  }, frequency: "Immediate" },
  { id: "n2", type: "Campaign Performance",       status: true,  channels: { email: true,  sms: false, push: false }, frequency: "Daily" },
  { id: "n3", type: "Affiliate Commission Due",   status: true,  channels: { email: true,  sms: true,  push: false }, frequency: "Monthly" },
  { id: "n4", type: "New Affiliate Application",  status: true,  channels: { email: true,  sms: false, push: true  }, frequency: "Immediate" },
  { id: "n5", type: "User Growth Report",         status: true,  channels: { email: true,  sms: false, push: false }, frequency: "Weekly" },
  { id: "n6", type: "System Alerts",              status: true,  channels: { email: true,  sms: true,  push: true  }, frequency: "Immediate" },
  { id: "n7", type: "Campaign Approval Needed",   status: false, channels: { email: true,  sms: false, push: false }, frequency: "Immediate" },
];

export function NotificationPreferences() {
  const [rows, setRows] = useState<NotifRow[]>(INITIAL);
  const [saved, setSaved] = useState(false);

  const toggleStatus = (id: string) => setRows(prev => prev.map(r => r.id === id ? { ...r, status: !r.status } : r));
  const toggleChannel = (id: string, ch: keyof NotifRow["channels"]) =>
    setRows(prev => prev.map(r => r.id === id ? { ...r, channels: { ...r.channels, [ch]: !r.channels[ch] } } : r));
  const setFrequency = (id: string, freq: string) =>
    setRows(prev => prev.map(r => r.id === id ? { ...r, frequency: freq } : r));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Notification Preferences</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => setRows(prev => prev.map(r => ({ ...r, status: true })))}>Enable All</Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => setRows(prev => prev.map(r => ({ ...r, status: false })))}>Disable All</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-semibold">Notification Type</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Channels</th>
                <th className="px-4 py-3 text-left font-semibold">Frequency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map(r => (
                <tr key={r.id} className={`hover:bg-gray-50 ${!r.status ? "opacity-50" : ""}`}>
                  <td className="px-4 py-3 font-medium text-gray-900">{r.type}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Switch checked={r.status} onCheckedChange={() => toggleStatus(r.id)} />
                      <Badge className={`text-xs border-0 ${r.status ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {r.status ? "On" : "Off"}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {(["email","sms","push"] as const).map(ch => (
                        <label key={ch} className="flex items-center gap-1 cursor-pointer text-xs">
                          <input type="checkbox" checked={r.channels[ch]} onChange={() => toggleChannel(r.id, ch)} className="rounded" disabled={!r.status} />
                          <span className="capitalize">{ch}</span>
                        </label>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Select value={r.frequency} onValueChange={v => setFrequency(r.id, v)} disabled={!r.status}>
                      <SelectTrigger className="h-7 text-xs w-32"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["Immediate","Hourly","Daily","Weekly","Monthly"].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <Button size="sm" className="bg-[#0a2642] hover:bg-[#0a2642]/90 gap-1.5" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}>
        {saved ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</> : <><Save className="h-3.5 w-3.5" /> Save Settings</>}
      </Button>
    </div>
  );
}
