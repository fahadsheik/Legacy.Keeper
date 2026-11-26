"use client";

import { Badge } from "@/components/ui/badge";
import { ChevronUp, ChevronDown, CheckCircle2, XCircle, Clock } from "lucide-react";
import type { ActionLog, LogSortKey } from "./quick-actions-client";

interface Props {
  logs: ActionLog[];
  sortKey: LogSortKey; setSortKey: (v: LogSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
}

const statusConfig = {
  success: { badge: "bg-green-100 text-green-700", icon: CheckCircle2, iconColor: "text-green-500" },
  failed:  { badge: "bg-red-100 text-red-700",     icon: XCircle,      iconColor: "text-red-500" },
  pending: { badge: "bg-amber-100 text-amber-700", icon: Clock,        iconColor: "text-amber-500" },
};

const actionColors: Record<string, string> = {
  "Password Reset":        "bg-blue-100 text-blue-700",
  "Trial Extension":       "bg-amber-100 text-amber-700",
  "Verification Resend":   "bg-green-100 text-green-700",
  "Plan Changes":          "bg-purple-100 text-purple-700",
  "2FA Reset":             "bg-red-100 text-red-700",
  "Account Unlock":        "bg-teal-100 text-teal-700",
  "Subscription Activate": "bg-indigo-100 text-indigo-700",
  "Send Communication":    "bg-orange-100 text-orange-700",
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function QuickActionsLog({ logs, sortKey, setSortKey, sortDir, setSortDir }: Props) {
  const SortBtn = ({ col, label }: { col: LogSortKey; label: string }) => (
    <button
      onClick={() => { if (sortKey === col) setSortDir(sortDir === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors"
    >
      {label}
      {sortKey === col
        ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />
        : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  if (logs.length === 0) {
    return (
      <div className="bg-white border rounded-xl px-4 py-12 text-center text-gray-400">
        No action logs match your filters.
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 text-left font-semibold">Log ID</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="actionType" label="Action Type" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Target User</th>
              <th className="px-4 py-3 text-left font-semibold">Performed By</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="timestamp" label="Timestamp" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Status</th>
              <th className="px-4 py-3 text-left font-semibold">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {logs.map(log => {
              const sCfg = statusConfig[log.status];
              const StatusIcon = sCfg.icon;
              return (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground">{log.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 ${actionColors[log.actionType] ?? "bg-gray-100 text-gray-700"}`}>
                      {log.actionType}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                        {log.targetUser[0]}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-900">{log.targetUser}</p>
                        <p className="text-xs text-muted-foreground">{log.targetEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700">{log.performedBy}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{formatTime(log.timestamp)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <StatusIcon className={`h-3.5 w-3.5 ${sCfg.iconColor}`} />
                      <Badge className={`text-xs border-0 capitalize ${sCfg.badge}`}>{log.status}</Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-48 truncate" title={log.note}>
                    {log.note || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t bg-gray-50 text-xs text-muted-foreground">
        Showing {logs.length} log entr{logs.length !== 1 ? "ies" : "y"}
      </div>
    </div>
  );
}
