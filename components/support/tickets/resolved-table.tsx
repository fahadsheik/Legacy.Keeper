"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, RotateCcw, ExternalLink, Star, Clock, MessageSquare, Mail, Phone } from "lucide-react";
import type { ResolvedTicket, ResolvedSortKey } from "./resolved-tickets-client";

interface Props {
  tickets: ResolvedTicket[];
  sortKey: ResolvedSortKey; setSortKey: (v: ResolvedSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  onReopen: (id: string) => void;
}

const priorityDot: Record<string, string> = {
  critical: "bg-red-500", high: "bg-orange-500", medium: "bg-amber-400", low: "bg-gray-400",
};

const channelIcon = { email: Mail, chat: MessageSquare, phone: Phone };

function CsatStars({ score }: { score: number | null }) {
  if (score === null) return <span className="text-xs text-muted-foreground italic">Not rated</span>;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`h-3.5 w-3.5 ${i <= score ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}`} />
      ))}
      <span className="text-xs font-semibold ml-1 text-gray-700">{score}</span>
    </div>
  );
}

function formatTime(min: number) {
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function ResolvedTable({ tickets, sortKey, setSortKey, sortDir, setSortDir, onReopen }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    const s = new Set(expanded);
    s.has(id) ? s.delete(id) : s.add(id);
    setExpanded(s);
  };

  const SortBtn = ({ col, label }: { col: ResolvedSortKey; label: string }) => (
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
        No resolved tickets match your filters.
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 text-left font-semibold">Ticket</th>
              <th className="px-4 py-3 text-left font-semibold">User</th>
              <th className="px-4 py-3 text-left font-semibold">Issue Type</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="resolvedDate" label="Resolved Date" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Resolved By</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="resolutionTimeMinutes" label="Res. Time" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="csat" label="CSAT" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {tickets.map(ticket => {
              const isExpanded = expanded.has(ticket.id);
              const ChannelIcon = channelIcon[ticket.channel];

              return (
                <>
                  <tr key={ticket.id}
                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${ticket.reopened ? "bg-orange-50/40" : ""}`}
                    onClick={() => toggleExpand(ticket.id)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${priorityDot[ticket.priority]}`} />
                        <span className="font-mono text-xs font-bold text-[#0f4c75]">{ticket.id}</span>
                        {ticket.reopened && (
                          <Badge className="text-xs border-0 bg-orange-100 text-orange-700">Reopened</Badge>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                          {ticket.user[0]}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-900">{ticket.user}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <ChannelIcon className="h-3 w-3" />{ticket.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <Badge variant="outline" className="text-xs">{ticket.issueType}</Badge>
                        <div className="flex flex-wrap gap-1">
                          {ticket.tags.map(tag => (
                            <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                          ))}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs text-gray-600">{formatDate(ticket.resolvedDate)}</td>

                    <td className="px-4 py-3 text-xs text-gray-700 font-medium">{ticket.resolvedBy}</td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-xs">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className={`font-semibold ${ticket.resolutionTimeMinutes <= 30 ? "text-green-600" : ticket.resolutionTimeMinutes <= 60 ? "text-amber-600" : "text-red-600"}`}>
                          {formatTime(ticket.resolutionTimeMinutes)}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />{ticket.messageCount} msgs
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <CsatStars score={ticket.csat} />
                      {ticket.csatComment && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-32" title={ticket.csatComment}>
                          "{ticket.csatComment}"
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                          <ExternalLink className="h-3 w-3" /> View
                        </Button>
                        {!ticket.reopened && (
                          <Button size="sm" variant="outline"
                            className="h-7 text-xs gap-1 text-orange-600 border-orange-200 hover:bg-orange-50"
                            onClick={() => onReopen(ticket.id)}>
                            <RotateCcw className="h-3 w-3" /> Reopen
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded resolution note */}
                  {isExpanded && (
                    <tr key={`${ticket.id}-expanded`} className="bg-gray-50">
                      <td colSpan={8} className="px-6 py-3">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Resolution Note</p>
                            <p className="text-sm text-gray-700">{ticket.resolutionNote}</p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <p className="text-xs text-muted-foreground">First response: <strong>{formatTime(ticket.firstResponseMinutes)}</strong></p>
                            <p className="text-xs text-muted-foreground">Total time: <strong>{formatTime(ticket.resolutionTimeMinutes)}</strong></p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t bg-gray-50 text-xs text-muted-foreground">
        Showing {tickets.length} resolved ticket{tickets.length !== 1 ? "s" : ""} · Click any row to expand resolution details
      </div>
    </div>
  );
}
