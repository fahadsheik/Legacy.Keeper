"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, Copy, Check } from "lucide-react";
import type { AssignedTicket } from "./assigned-tickets-client";

interface Props {
  ticket: AssignedTicket;
  onClose: () => void;
}

const TEMPLATES: Record<string, { label: string; body: string }[]> = {
  "Payment Failed": [
    {
      label: "Payment Acknowledgement",
      body: `Hi {name},\n\nThank you for reaching out. We've received your report about the payment issue and are investigating it with our payment partner Razorpay.\n\nWe'll update you within 2 business hours. If the amount was deducted, it will be refunded within 5–7 business days.\n\nApologies for the inconvenience.\n\nBest regards,\nLegacy Keeper Support`,
    },
    {
      label: "Refund Initiated",
      body: `Hi {name},\n\nWe've initiated a refund for your failed transaction. You should see it reflected in your account within 5–7 business days depending on your bank.\n\nYour subscription has been activated manually in the meantime.\n\nBest regards,\nLegacy Keeper Support`,
    },
  ],
  "Nominee Add": [
    {
      label: "Nominee Setup Guide",
      body: `Hi {name},\n\nThank you for contacting us. To add a nominee:\n\n1. Go to Dashboard → Nominees\n2. Click "Add Nominee"\n3. Fill in their details and send the invitation\n\nThe nominee will receive an email to accept. Let us know if you face any issues.\n\nBest regards,\nLegacy Keeper Support`,
    },
  ],
  "Trial Extension": [
    {
      label: "Trial Extension Approved",
      body: `Hi {name},\n\nWe've extended your free trial by 7 days. You now have full access until {date}.\n\nWe hope this gives you enough time to explore all features. Feel free to reach out if you have any questions.\n\nBest regards,\nLegacy Keeper Support`,
    },
    {
      label: "Trial Extension Declined",
      body: `Hi {name},\n\nThank you for your request. Unfortunately, we're unable to extend the trial at this time. However, you can subscribe for just ₹1,000/year to continue using Legacy Keeper.\n\nClick here to subscribe: {link}\n\nBest regards,\nLegacy Keeper Support`,
    },
  ],
  default: [
    {
      label: "General Acknowledgement",
      body: `Hi {name},\n\nThank you for reaching out to Legacy Keeper Support. We've received your query and will get back to you within 4 business hours.\n\nBest regards,\nLegacy Keeper Support`,
    },
    {
      label: "Request for More Info",
      body: `Hi {name},\n\nThank you for contacting us. To help resolve your issue faster, could you please provide:\n\n1. A screenshot of the error (if any)\n2. The steps you followed before the issue occurred\n3. Your device and browser details\n\nBest regards,\nLegacy Keeper Support`,
    },
    {
      label: "Issue Resolved",
      body: `Hi {name},\n\nWe're happy to let you know that your issue has been resolved. Please try again and let us know if you face any further problems.\n\nThank you for your patience.\n\nBest regards,\nLegacy Keeper Support`,
    },
  ],
};

export function TemplateResponseModal({ ticket, onClose }: Props) {
  const templates = TEMPLATES[ticket.issueType] ?? TEMPLATES.default;
  const [selected, setSelected] = useState(0);
  const [body, setBody] = useState(
    templates[0].body.replace("{name}", ticket.user.split(" ")[0])
  );
  const [copied, setCopied] = useState(false);

  const selectTemplate = (idx: number) => {
    setSelected(idx);
    setBody(templates[idx].body.replace("{name}", ticket.user.split(" ")[0]));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-4 w-4 text-[#0f4c75]" /> Send Response — {ticket.id}
          </DialogTitle>
          <DialogDescription>
            To: <strong>{ticket.user}</strong> ({ticket.email}) · Issue: {ticket.issueType}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Template selector */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Quick Templates</p>
            <div className="flex flex-wrap gap-2">
              {templates.map((t, i) => (
                <button key={i} onClick={() => selectTemplate(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected === i
                      ? "bg-[#0f4c75] text-white border-[#0f4c75]"
                      : "bg-white text-gray-600 border-gray-200 hover:border-[#0f4c75] hover:text-[#0f4c75]"
                  }`}>
                  {t.label}
                </button>
              ))}
              {/* Always show default templates too */}
              {ticket.issueType !== "default" && TEMPLATES.default.map((t, i) => (
                <button key={`d${i}`} onClick={() => { setSelected(templates.length + i); setBody(TEMPLATES.default[i].body.replace("{name}", ticket.user.split(" ")[0])); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected === templates.length + i
                      ? "bg-[#0f4c75] text-white border-[#0f4c75]"
                      : "bg-white text-gray-600 border-gray-200 hover:border-[#0f4c75] hover:text-[#0f4c75]"
                  }`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Editable body */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Message</p>
            <Textarea value={body} onChange={e => setBody(e.target.value)} rows={10} className="text-sm font-mono" />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">{ticket.issueType}</Badge>
              <Badge variant="outline" className="text-xs">{ticket.priority} priority</Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
                {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy"}
              </Button>
              <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
              <Button size="sm" className="bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5" onClick={onClose}>
                <Send className="h-3.5 w-3.5" /> Send Response
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
