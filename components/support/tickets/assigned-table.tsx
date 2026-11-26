"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ChevronUp, ChevronDown, CheckCircle2, Send, Info,
  FileText, ExternalLink, User, Calendar, CreditCard,
} from "lucide-react";
import type { AssignedTicket, AssignedStatus, Priority } from "./assigned-tickets-client";

interface Props {
  tickets: AssignedTicket[];
  sortKey: string; setSortKey: (v: any) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  onUpdateStatus: (id: string, status: AssignedStatus) => void;
  onResolve: (id: string) => void;
  onOpenTemplate: (ticket: AssignedTicket) => void;
}

const priorityConfig: Record<Priority, { badge: string; dot: string }> = {
  critical: { badge: "bg-red-100 text-red-700",      dot: "bg-red-500" },
  high:     { badge: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
  medium:   { badge: "bg-amber-100 text-amber-700",   dot: "bg-amber-400" },
  low:      { badge: "bg-gray-100 text-gray-600",     dot: "bg-gray-400" },
};

const statusConfig: Record<AssignedStatus, { badge: string; label: string }> = {
  in_progress:        { badge: "bg-blue-100 text-blue-700",   label: "In Progress" },
  awaiting_response:  { badge: "bg-amber-100 text-amber-700", label: "Awaiting Response" },
  pending_info:       { badge: "bg-purple-100 text-purple-700", label: "Pending Info" },
};

const planBadge: Record<string, string> = {
  paid:  "bg-green-100 text-green-700",
  basic: "bg-blue-100 text-blue-700",
  trial: "bg-amber-100 text-amber-700",
};

function formatSLA(min: number) {
  if (min < 0) return `${Math.abs(min)}m overdue`;
  if (min < 60) return `${min}m left`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

function formatDeadline(min: number) {
  if (min < 0) return <span className="text-red-600 font-semibold text-xs">{Math.abs(min)}m overdue</span>;
  if (min <= 30) return <span className="text-red-600 font-semibold text-xs">{min}m left</span>;
  if (min <= 60) return <span className="text-amber-600 font-semibold text-xs">{min}m left</span>;
  return <span className="text-gray-600 text-xs">{Math.floor(min / 60)}h {min % 60}m left</span>;
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff / 60)}h ago`;
}

export function AssignedTable({ tickets, sortKey, setSortKey, sortDir, setSortDir, onUpdateStatus, onResolve, onOpenTemplate }: Props) {
  const SortBtn = ({ col, label }: { col: string; label: string }) => (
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
        No tickets match your filters.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tickets.map(ticket => {
        const pCfg = priorityConfig[ticket.priority];
        const sCfg = statusConfig[ticket.status];

        return (
          <div key={ticket.id} className="bg-white border rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
            {/* Top bar */}
            <div className={`h-1 ${ticket.slaMinutes < 0 ? "bg-red-500" : ticket.slaMinutes < 60 ? "bg-amber-400" : "bg-green-400"}`} />

            <div className="p-4">
              <div className="flex items-start gap-4">
                {/* Left — ticket info */}
                <div className="flex-1 min-w-0 space-y-3">
                  {/* Header row */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${pCfg.dot}`} />
                    <span className="font-mono text-sm font-bold text-[#0f4c75]">{ticket.id}</span>
                    <Badge className={`text-xs border-0 ${pCfg.badge}`}>{ticket.priority}</Badge>
                    <Badge className={`text-xs border-0 ${sCfg.badge}`}>{sCfg.label}</Badge>
                    <Badge variant="outline" className="text-xs">{ticket.issueType}</Badge>
                    {ticket.tags.map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                    ))}
                  </div>

                  {/* User + context row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                        {ticket.user[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{ticket.user}</p>
                        <p className="text-xs text-muted-foreground">{ticket.email}</p>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CreditCard className="h-3 w-3" />
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${planBadge[ticket.plan]}`}>
                          {ticket.userContext.plan}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="h-3 w-3" /> Account: {ticket.userContext.accountAge}
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" /> Last login: {ticket.userContext.lastLogin}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {ticket.userContext.openTickets} open ticket{ticket.userContext.openTickets !== 1 ? "s" : ""}
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-xs text-muted-foreground">
                        SLA: <span className={`font-semibold ${ticket.slaMinutes < 0 ? "text-red-600" : ticket.slaMinutes < 60 ? "text-amber-600" : "text-gray-700"}`}>
                          {formatSLA(ticket.slaMinutes)}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Response: {formatDeadline(ticket.responseDeadlineMinutes)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {ticket.messageCount} message{ticket.messageCount !== 1 ? "s" : ""}
                        {ticket.lastReply && ` · last ${timeAgo(ticket.lastReply)}`}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right — actions */}
                <div className="flex flex-col gap-2 shrink-0">
                  <Button size="sm" className="h-8 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5 w-36">
                    <ExternalLink className="h-3.5 w-3.5" /> Open Ticket
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 w-36"
                    onClick={() => onOpenTemplate(ticket)}>
                    <Send className="h-3.5 w-3.5" /> Send Response
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 w-36">
                    <Info className="h-3.5 w-3.5" /> Request Info
                  </Button>
                  <Button size="sm" variant="outline"
                    className="h-8 text-xs gap-1.5 w-36 text-green-700 border-green-200 hover:bg-green-50"
                    onClick={() => onResolve(ticket.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                  </Button>
                </div>
              </div>

              {/* Status update row */}
              <div className="flex items-center gap-3 mt-3 pt-3 border-t">
                <span className="text-xs text-muted-foreground">Update status:</span>
                <Select value={ticket.status} onValueChange={v => onUpdateStatus(ticket.id, v as AssignedStatus)}>
                  <SelectTrigger className="h-7 text-xs w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="awaiting_response">Awaiting Response</SelectItem>
                    <SelectItem value="pending_info">Pending Info</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-xs text-muted-foreground ml-auto">
                  Assigned {timeAgo(ticket.assignedAt)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
