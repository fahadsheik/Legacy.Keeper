"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertOctagon, User, Clock, MessageSquare, Phone, Mail, ArrowUpRight, ExternalLink } from "lucide-react";
import type { EscalatedTicket } from "./escalated-tickets-client";

interface Props { ticket: EscalatedTicket; onClose: () => void; }

const reasonConfig: Record<string, string> = {
  "Verification Delay": "bg-amber-50 border-amber-200 text-amber-800",
  "Complex Issue":      "bg-blue-50 border-blue-200 text-blue-800",
  "SLA Breached":       "bg-red-50 border-red-200 text-red-800",
  "User Complaint":     "bg-orange-50 border-orange-200 text-orange-800",
  "Legal / Compliance": "bg-purple-50 border-purple-200 text-purple-800",
  "Payment Dispute":    "bg-rose-50 border-rose-200 text-rose-800",
  "Emergency Access":   "bg-red-50 border-red-200 text-red-800",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function EscalationReasonModal({ ticket, onClose }: Props) {
  const rCfg = reasonConfig[ticket.escalationReason] ?? "bg-gray-50 border-gray-200 text-gray-800";

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-red-500" />
            Escalation Details — {ticket.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Reason */}
          <div className={`rounded-lg border p-4 ${rCfg}`}>
            <p className="text-xs font-bold uppercase tracking-wide mb-1">Escalation Reason</p>
            <p className="text-base font-semibold">{ticket.escalationReason}</p>
          </div>

          {/* Note */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Escalation Note</p>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-3 border">
              {ticket.escalationNote}
            </p>
          </div>

          {/* Escalation chain */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-lg p-3 border">
              <p className="text-xs text-muted-foreground mb-1">Escalated By</p>
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-gray-500" />
                <span className="text-sm font-semibold">{ticket.escalatedBy}</span>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 border">
              <p className="text-xs text-muted-foreground mb-1">Escalated To</p>
              <div className="flex items-center gap-1.5">
                <ArrowUpRight className="h-3.5 w-3.5 text-[#0f4c75]" />
                <span className="text-sm font-semibold text-[#0f4c75]">{ticket.escalatedTo}</span>
              </div>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: "Waiting", value: `${ticket.waitingHours}h`, icon: Clock, color: "text-amber-600" },
              { label: "Messages", value: ticket.messageCount, icon: MessageSquare, color: "text-blue-600" },
              { label: "Contact Attempts", value: ticket.contactAttempts, icon: Phone, color: "text-purple-600" },
            ].map(m => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="bg-gray-50 rounded-lg p-3 border">
                  <Icon className={`h-4 w-4 ${m.color} mx-auto mb-1`} />
                  <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                </div>
              );
            })}
          </div>

          {/* User info */}
          <div className="bg-gray-50 rounded-lg p-3 border space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">User</p>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold">
                {ticket.user[0]}
              </div>
              <div>
                <p className="text-sm font-semibold">{ticket.user}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />{ticket.email}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Escalated: {formatDate(ticket.escalatedAt)}</p>
            <p className="text-xs text-muted-foreground">Created: {formatDate(ticket.createdAt)}</p>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
            <Button size="sm" className="bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5">
              <ExternalLink className="h-3.5 w-3.5" /> Open Full Ticket
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
