"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Bell, Phone, Mail, FileCheck, FileX, ArrowRight, CheckCircle2, AlertOctagon, Clock } from "lucide-react";
import type { Protocol } from "./escalation-protocols-client";

interface Props {
  protocol: Protocol;
  onClose: () => void;
  onNotify: () => void;
}

const severityConfig = {
  critical: { badge: "bg-red-100 text-red-700",      bar: "bg-red-500" },
  high:     { badge: "bg-orange-100 text-orange-700", bar: "bg-orange-400" },
  medium:   { badge: "bg-amber-100 text-amber-700",   bar: "bg-amber-400" },
};

export function ProtocolDetailPanel({ protocol, onClose, onNotify }: Props) {
  const sCfg = severityConfig[protocol.severity];

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      {/* Header */}
      <div className={`h-1.5 ${sCfg.bar}`} />
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <div>
          <p className="text-sm font-bold text-gray-900">{protocol.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge className={`text-xs border-0 capitalize ${sCfg.badge}`}>{protocol.severity}</Badge>
            {protocol.timeSensitive && <Badge className="text-xs border-0 bg-red-100 text-red-700">⏱ Time-Sensitive</Badge>}
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" /> SLA: {protocol.slaMinutes}m
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-amber-600 border-amber-200 hover:bg-amber-50" onClick={onNotify}>
            <Bell className="h-3 w-3" /> Notify
          </Button>
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-5 max-h-[calc(100vh-20rem)] overflow-y-auto">
        {/* Description */}
        <p className="text-sm text-gray-600 leading-relaxed">{protocol.description}</p>

        {/* Decision Tree */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Decision Tree</p>
          <div className="space-y-2">
            {protocol.steps.map((step, idx) => (
              <div key={step.step} className="relative">
                <div className="flex items-start gap-3 p-3 rounded-xl border bg-gray-50">
                  <div className="w-6 h-6 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                    {step.step}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 mb-1">{step.condition}</p>
                    <p className="text-xs text-muted-foreground mb-2">→ {step.action}</p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {step.timeLimit}
                      </span>
                      <span className="text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Yes → {step.nextIfYes === "resolve" ? "✅ Resolve" : `Step ${step.nextIfYes}`}
                      </span>
                      <span className="text-xs text-red-600 flex items-center gap-1">
                        <AlertOctagon className="h-3 w-3" />
                        No → {step.nextIfNo === "escalate" ? "🔺 Escalate" : `Step ${step.nextIfNo}`}
                      </span>
                    </div>
                  </div>
                </div>
                {idx < protocol.steps.length - 1 && (
                  <div className="flex justify-center my-1">
                    <ArrowRight className="h-3 w-3 text-gray-300 rotate-90" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Stakeholders */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Key Stakeholders</p>
          <div className="space-y-2">
            {protocol.stakeholders.map(s => (
              <div key={s.email} className="flex items-center justify-between p-3 rounded-xl border bg-white hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                    {s.name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-900">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.role}</p>
                    <p className="text-xs text-amber-600 font-medium">Response: {s.responseTime}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" className="h-7 w-7 p-0" title={s.email}>
                    <Mail className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 w-7 p-0" title={s.phone}>
                    <Phone className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Documents */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Documentation Requirements</p>
          <div className="space-y-2">
            {protocol.documents.map(doc => (
              <div key={doc.name} className={`flex items-start gap-3 p-2.5 rounded-lg border ${doc.required ? "bg-red-50 border-red-200" : "bg-gray-50 border-gray-200"}`}>
                {doc.required
                  ? <FileCheck className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                  : <FileX className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />}
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-gray-900">{doc.name}</p>
                    <Badge className={`text-xs border-0 ${doc.required ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"}`}>
                      {doc.required ? "Required" : "Optional"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{doc.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
