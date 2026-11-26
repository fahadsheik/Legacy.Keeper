"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, Eye, Bell, Clock, ShieldAlert, CheckCircle2 } from "lucide-react";
import type { Protocol, ProtocolSortKey } from "./escalation-protocols-client";

interface Props {
  protocols: Protocol[];
  sortKey: ProtocolSortKey; setSortKey: (v: ProtocolSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  activeId: string | null;
  onView: (p: Protocol) => void;
  onNotify: (p: Protocol) => void;
}

const severityConfig = {
  critical: { badge: "bg-red-100 text-red-700",      bar: "bg-red-500",    dot: "bg-red-500 animate-pulse" },
  high:     { badge: "bg-orange-100 text-orange-700", bar: "bg-orange-400", dot: "bg-orange-500" },
  medium:   { badge: "bg-amber-100 text-amber-700",   bar: "bg-amber-400",  dot: "bg-amber-400" },
};

const triggerColor: Record<string, string> = {
  "SLA Breach":         "bg-red-50 text-red-700",
  "Verification Delay": "bg-amber-50 text-amber-700",
  "Legal / Compliance": "bg-purple-50 text-purple-700",
  "Payment Dispute":    "bg-blue-50 text-blue-700",
  "User Complaint":     "bg-orange-50 text-orange-700",
  "Emergency Access":   "bg-gray-100 text-gray-700",
};

export function ProtocolTable({ protocols, sortKey, setSortKey, sortDir, setSortDir, activeId, onView, onNotify }: Props) {
  const SortBtn = ({ col, label }: { col: ProtocolSortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  if (protocols.length === 0) {
    return <div className="bg-white border rounded-xl px-4 py-16 text-center text-gray-400">No protocols match your filters.</div>;
  }

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <th className="px-4 py-3 text-left font-semibold"><SortBtn col="name" label="Protocol Name" /></th>
            <th className="px-4 py-3 text-left font-semibold">Trigger Condition</th>
            <th className="px-4 py-3 text-left font-semibold">Severity</th>
            <th className="px-4 py-3 text-left font-semibold">SLA</th>
            <th className="px-4 py-3 text-left font-semibold"><SortBtn col="lastUpdated" label="Last Updated" /></th>
            <th className="px-4 py-3 text-left font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {protocols.map(p => {
            const sCfg = severityConfig[p.severity];
            const isActive = activeId === p.id;
            return (
              <tr key={p.id} className={`hover:bg-gray-50 transition-colors cursor-pointer ${isActive ? "bg-blue-50" : ""}`}
                onClick={() => onView(p)}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${sCfg.dot}`} />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                      <p className="text-xs text-muted-foreground">Owner: {p.owner}</p>
                    </div>
                    {p.timeSensitive && (
                      <Badge className="text-xs border-0 bg-red-100 text-red-700 ml-1">⏱ Time-Sensitive</Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-1">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${triggerColor[p.trigger] ?? "bg-gray-100 text-gray-600"}`}>
                      {p.trigger}
                    </span>
                    <p className="text-xs text-muted-foreground">{p.triggerCondition}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge className={`text-xs border-0 capitalize ${sCfg.badge}`}>{p.severity}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 text-xs">
                    <Clock className={`h-3 w-3 ${p.slaMinutes <= 30 ? "text-red-500" : "text-muted-foreground"}`} />
                    <span className={`font-semibold ${p.slaMinutes <= 30 ? "text-red-600" : "text-gray-700"}`}>{p.slaMinutes}m</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(p.lastUpdated).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    <Button size="sm" className="h-7 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1" onClick={() => onView(p)}>
                      <Eye className="h-3 w-3" /> View
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-amber-600 border-amber-200 hover:bg-amber-50"
                      onClick={() => onNotify(p)}>
                      <Bell className="h-3 w-3" /> Notify
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
        {protocols.length} protocol{protocols.length !== 1 ? "s" : ""} · Click a row to view full details
      </div>
    </div>
  );
}
