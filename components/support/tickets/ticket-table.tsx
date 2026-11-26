"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronUp, ChevronDown, UserCheck, ArrowUpCircle, ExternalLink, Mail, MessageSquare, Phone } from "lucide-react";
import type { Ticket, Priority, SortKey } from "./open-tickets-client";

interface Props {
  tickets: Ticket[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  onChangePriority: (id: string, p: Priority) => void;
  sortKey: SortKey; setSortKey: (v: SortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
}

const priorityConfig: Record<Priority, { badge: string; dot: string }> = {
  critical: { badge: "bg-red-100 text-red-700",     dot: "bg-red-500" },
  high:     { badge: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
  medium:   { badge: "bg-amber-100 text-amber-700",  dot: "bg-amber-400" },
  low:      { badge: "bg-gray-100 text-gray-600",    dot: "bg-gray-400" },
};

const slaConfig = {
  breached: "bg-red-100 text-red-700",
  at_risk:  "bg-amber-100 text-amber-700",
  on_track: "bg-green-100 text-green-700",
};

const channelIcon = { email: Mail, chat: MessageSquare, phone: Phone };

function formatSLA(minutes: number): string {
  if (minutes < 0) return `${Math.abs(minutes)}m overdue`;
  if (minutes < 60) return `${minutes}m left`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export function TicketTable({ tickets, selected, onToggleSelect, onToggleAll, onChangePriority, sortKey, setSortKey, sortDir, setSortDir }: Props) {
  const allSelected = tickets.length > 0 && tickets.every(t => selected.has(t.id));

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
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

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 w-8">
                <input type="checkbox" checked={allSelected} onChange={onToggleAll} className="rounded" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Ticket ID</th>
              <th className="px-4 py-3 text-left font-semibold">User</th>
              <th className="px-4 py-3 text-left font-semibold">Issue Type</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="priority" label="Priority" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="slaMinutes" label="SLA Timer" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Assignee</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="created" label="Created" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {tickets.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                  No tickets match your filters.
                </td>
              </tr>
            ) : tickets.map(ticket => {
              const pCfg = priorityConfig[ticket.priority];
              const ChannelIcon = channelIcon[ticket.channel];
              const isSelected = selected.has(ticket.id);

              return (
                <tr key={ticket.id}
                  className={`hover:bg-gray-50 transition-colors ${isSelected ? "bg-blue-50" : ""}`}>
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={isSelected} onChange={() => onToggleSelect(ticket.id)} className="rounded" />
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${pCfg.dot}`} />
                      <span className="font-mono text-xs font-semibold text-[#0f4c75]">{ticket.id}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                        {ticket.user[0]}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-900">{ticket.user}</p>
                        <p className="text-xs text-muted-foreground">{ticket.email}</p>
                      </div>
                      <ChannelIcon className="h-3 w-3 text-muted-foreground ml-1 shrink-0" />
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <Badge variant="outline" className="text-xs">{ticket.issueType}</Badge>
                      <div className="flex flex-wrap gap-1">
                        {ticket.tags.map(tag => (
                          <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <Select value={ticket.priority} onValueChange={v => onChangePriority(ticket.id, v as Priority)}>
                      <SelectTrigger className={`h-7 text-xs w-28 border-0 ${pCfg.badge} font-semibold`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">🔴 Critical</SelectItem>
                        <SelectItem value="high">🟠 High</SelectItem>
                        <SelectItem value="medium">🟡 Medium</SelectItem>
                        <SelectItem value="low">⚪ Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>

                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <Badge className={`text-xs border-0 ${slaConfig[ticket.slaStatus]}`}>
                        {ticket.slaStatus === "breached" ? "⚠ Breached" : ticket.slaStatus === "at_risk" ? "⏳ At Risk" : "✓ On Track"}
                      </Badge>
                      <p className={`text-xs font-mono font-semibold ${ticket.slaMinutes < 0 ? "text-red-600" : ticket.slaMinutes < 30 ? "text-amber-600" : "text-gray-600"}`}>
                        {formatSLA(ticket.slaMinutes)}
                      </p>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    {ticket.assignee
                      ? <span className="text-xs text-gray-700 font-medium">{ticket.assignee}</span>
                      : <span className="text-xs text-muted-foreground italic">Unassigned</span>}
                  </td>

                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(ticket.created)}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button size="sm" className="h-7 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1">
                        <ExternalLink className="h-3 w-3" /> Open
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                        title="Assign to self">
                        <UserCheck className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50"
                        title="Escalate">
                        <ArrowUpCircle className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t bg-gray-50 text-xs text-muted-foreground flex items-center justify-between">
        <span>Showing {tickets.length} ticket{tickets.length !== 1 ? "s" : ""}</span>
        {selected.size > 0 && (
          <span className="text-[#0f4c75] font-medium">{selected.size} selected</span>
        )}
      </div>
    </div>
  );
}
