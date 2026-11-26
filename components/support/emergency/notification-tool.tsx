"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Bell, Send, CheckCircle2, Clock, AlertOctagon, Mail, Phone, MessageSquare } from "lucide-react";
import type { Protocol } from "./escalation-protocols-client";

interface Props {
  protocol: Protocol;
  onClose: () => void;
}

const severityConfig = {
  critical: { badge: "bg-red-100 text-red-700",      icon: AlertOctagon, color: "text-red-600" },
  high:     { badge: "bg-orange-100 text-orange-700", icon: AlertOctagon, color: "text-orange-600" },
  medium:   { badge: "bg-amber-100 text-amber-700",   icon: Clock,        color: "text-amber-600" },
};

export function NotificationTool({ protocol, onClose }: Props) {
  const [selectedStakeholders, setSelectedStakeholders] = useState<Set<string>>(
    new Set(protocol.stakeholders.map(s => s.email))
  );
  const [channels, setChannels] = useState({ email: true, sms: false, inApp: true });
  const [message, setMessage] = useState(
    `URGENT: ${protocol.name} protocol triggered.\n\nTrigger: ${protocol.triggerCondition}\nSeverity: ${protocol.severity.toUpperCase()}\nSLA: ${protocol.slaMinutes} minutes\n\nImmediate action required. Please review the escalation protocol and respond within your designated response time.\n\nRef: ${protocol.id} | ${new Date().toLocaleString("en-IN")}`
  );
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const toggleStakeholder = (email: string) => {
    const s = new Set(selectedStakeholders);
    s.has(email) ? s.delete(email) : s.add(email);
    setSelectedStakeholders(s);
  };

  const handleSend = async () => {
    setSending(true);
    await new Promise(r => setTimeout(r, 1500));
    setSending(false);
    setSent(true);
    setTimeout(onClose, 2500);
  };

  const sCfg = severityConfig[protocol.severity];
  const SIcon = sCfg.icon;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-amber-500" />
            Send Escalation Notification
          </DialogTitle>
        </DialogHeader>

        {sent ? (
          <div className="flex flex-col items-center justify-center py-8 gap-3">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
            <p className="text-base font-semibold text-green-700">Notifications sent successfully!</p>
            <p className="text-sm text-muted-foreground text-center">
              {selectedStakeholders.size} stakeholder{selectedStakeholders.size !== 1 ? "s" : ""} notified via {[channels.email && "Email", channels.sms && "SMS", channels.inApp && "In-App"].filter(Boolean).join(", ")}.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Protocol info */}
            <div className={`flex items-center gap-3 p-3 rounded-xl border ${protocol.severity === "critical" ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"}`}>
              <SIcon className={`h-5 w-5 ${sCfg.color} shrink-0`} />
              <div>
                <p className="text-sm font-bold text-gray-900">{protocol.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge className={`text-xs border-0 ${sCfg.badge}`}>{protocol.severity}</Badge>
                  <span className="text-xs text-muted-foreground">{protocol.triggerCondition}</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />{protocol.slaMinutes}m SLA
                  </span>
                </div>
              </div>
            </div>

            {/* Notification channels */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Notification Channels</p>
              <div className="flex gap-4">
                {[
                  { key: "email", label: "Email", icon: Mail },
                  { key: "sms",   label: "SMS",   icon: MessageSquare },
                  { key: "inApp", label: "In-App",icon: Bell },
                ].map(ch => {
                  const Icon = ch.icon;
                  const checked = channels[ch.key as keyof typeof channels];
                  return (
                    <div key={ch.key} className="flex items-center gap-2">
                      <Checkbox id={ch.key} checked={checked}
                        onCheckedChange={v => setChannels(c => ({ ...c, [ch.key]: !!v }))} />
                      <Label htmlFor={ch.key} className="flex items-center gap-1.5 text-sm cursor-pointer">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" />{ch.label}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stakeholders */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Notify Stakeholders ({selectedStakeholders.size} selected)
              </p>
              <div className="space-y-2">
                {protocol.stakeholders.map(s => (
                  <div key={s.email}
                    className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-colors ${selectedStakeholders.has(s.email) ? "bg-blue-50 border-blue-200" : "bg-white hover:bg-gray-50"}`}
                    onClick={() => toggleStakeholder(s.email)}>
                    <div className="flex items-center gap-3">
                      <Checkbox checked={selectedStakeholders.has(s.email)}
                        onCheckedChange={() => toggleStakeholder(s.email)} />
                      <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                        {s.name[0]}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-900">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.role} · {s.responseTime}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                      <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Message */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Message</p>
              <Textarea value={message} onChange={e => setMessage(e.target.value)} rows={7} className="text-xs font-mono" />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
              <Button
                className="flex-1 bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-2"
                disabled={sending || selectedStakeholders.size === 0}
                onClick={handleSend}>
                {sending
                  ? <><Bell className="h-4 w-4 animate-bounce" /> Sending…</>
                  : <><Send className="h-4 w-4" /> Send to {selectedStakeholders.size} stakeholder{selectedStakeholders.size !== 1 ? "s" : ""}</>}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
