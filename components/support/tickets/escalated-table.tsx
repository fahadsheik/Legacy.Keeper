"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ChevronUp, ChevronDown, Eye, Phone, CheckCircle2,
  Clock, AlertOctagon, MessageSquare, ArrowUpRight, User,
} from "lucide-react";
import type { EscalatedTicket, EscStatus, EscSortKey } from "./escalated-tickets-client";

interface Props {
  tickets: EscalatedTicket[];
  sortKey: EscSortKey; setSortKey: (v: EscSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  onViewDetail: (t: EscalatedTicket) => void;
  onResolve: (id: string) => void;
  onUpdateStatus: (id: string, s: EscStatus) => void;
}

const priorityConfig = {
  critical: { badge: "bg-red-100 text-red-700",      dot: "bg-red-500",    bar: "bg-red-500" },
  high:     { badge: "bg-orange-100 text-orange-700", dot: "bg-orange-500", bar: "bg-orange-400" },
};

const statusConfig: Record<EscStatus, { badge: string; label: string }> = {
  escalated:       { badge: "bg-red-100 text-red-700",      label: "Escalated" },
  under_review:    { badge: "bg-blue-100 text-blue-700",    label: "Under Review" },
  pending_manager: { badge: "bg-purple-100 text-purple-700",label: "Pending Manager" },
  resolved:        { badge: "bg-green-100 text-green-700",  label: "Resolved" },
};

const reasonConfig: Record<string, string> = {
  "Verification Delay": "bg-amber-50 text-amber-700 border-amber-200",
  "Complex Issue":      "bg-blue-50 text-blue-700 border-blue-200",
  "SLA Breached":       "bg-red-50 text-red-700 border-red-200",
  "User Complaint":     "bg-orange-50 text-orange-700 border-orange-200",
  "Legal / Compliance": "bg-purple-50 text-purple-700 border-purple-200",
  "Payment Dispute":    "bg-rose-50 text-rose-700 border-rose-200",
  "Emergency Access":   "bg-red-50 text-red-700 border-red-200",
};

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

export function EscalatedTable({ tickets, sortKey, setSortKey, sortDir, setSortDir, onViewDetail, onResolve, onUpdateStatus }: Props) {
  const SortBtn = ({ col, label }: { col: EscSortKey; label: string }) => (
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

  if (tickets.length === 0) {
    return (
      <div className="bg-white border rounded-xl px-4 py-16 text-center text-gray-400">
        No escalated tickets match your filters.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tickets.map(ticket => {
        const pCfg = priorityConfig[ticket.priority];
        const sCfg = statusConfig[ticket.status];
        const rCfg = reasonConfig[ticket.escalationReason] ?? "bg-gray-50 text-gray-700 border-gray-200";
        const isResolved = ticket.status === "resolved";

        return (
          <div key={ticket.id}
            className={`bg-white border rounded-xl overflow-hidden hover:shadow-sm transition-shadow ${isResolved ? "opacity-60" : ""}`}>
            {/* Priority bar */}
            <div className={`h-1.5 ${pCfg.bar}`} />

            <div className="p-4 space-y-3">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${pCfg.dot} animate-pulse`} />
                  <span className="font-mono text-sm font-bold text-[#0f4c75]">{ticket.id}</span>
                  <Badge className={`text-xs border-0 ${pCfg.badge}`}>{ticket.priority}</Badge>
                  <Badge className={`text-xs border-0 ${sCfg.badge}`}>{sCfg.label}</Badge>
                  <Badge variant="outline" className="text-xs">{ticket.issueType}</Badge>
                  {ticket.tags.map(tag => (
                    <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                    onClick={() => onViewDetail(ticket)}>
                    <Eye className="h-3 w-3" /> Details
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                    <Phone className="h-3 w-3" /> Contact
                  </Button>
                  {!isResolved && (
                    <Button size="sm" variant="outline"
                      className="h-7 text-xs gap-1 text-green-700 border-green-200 hover:bg-green-50"
                      onClick={() => onResolve(ticket.id)}>
                      <CheckCircle2 className="h-3 w-3" /> Resolve
                    </Button>
                  )}
                </div>
              </div>

              {/* Escalation reason banner */}
              <div className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 ${rCfg}`}>
                <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-bold uppercase tracking-wide">{ticket.escalationReason}</span>
                    <ArrowUpRight className="h-3 w-3" />
                    <span className="text-xs font-medium">{ticket.escalatedTo}</span>
                  </div>
                  <p className="text-xs leading-relaxed line-clamp-2">{ticket.escalationNote}</p>
                </div>
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                    {ticket.user[0]}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-900">{ticket.user}</p>
                    <p className="text-xs text-muted-foreground">{ticket.email}</p>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>By: <strong>{ticket.escalatedBy}</strong></span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Escalated {timeAgo(ticket.escalatedAt)}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-xs">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className={`font-semibold ${ticket.waitingHours >= 8 ? "text-red-600" : ticket.waitingHours >= 4 ? "text-amber-600" : "text-gray-700"}`}>
                      Waiting {ticket.waitingHours}h
                    </span>
                  </div>
                  <div className="text-xs text-red-600 font-medium">
                    SLA +{ticket.slaBreachedMinutes}m overdue
                  </div>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MessageSquare className="h-3 w-3" />
                    {ticket.messageCount} messages
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {ticket.contactAttempts} contact attempt{ticket.contactAttempts !== 1 ? "s" : ""}
                  </div>
                </div>
              </div>

              {/* Status update */}
              {!isResolved && (
                <div className="flex items-center gap-3 pt-2 border-t">
                  <span className="text-xs text-muted-foreground">Update status:</span>
                  <Select value={ticket.status} onValueChange={v => onUpdateStatus(ticket.id, v as EscStatus)}>
                    <SelectTrigger className="h-7 text-xs w-48"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="escalated">Escalated</SelectItem>
                      <SelectItem value="under_review">Under Review</SelectItem>
                      <SelectItem value="pending_manager">Pending Manager</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-xs text-muted-foreground ml-auto">
                    Created {timeAgo(ticket.createdAt)}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
