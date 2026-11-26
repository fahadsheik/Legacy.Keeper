"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import {
  CheckCircle2, XCircle, Info, ArrowUpCircle,
  FileCheck, FileX, User, Clock, Mail,
} from "lucide-react";
import type { VerificationRequest } from "./verification-queue-client";

interface Props {
  request: VerificationRequest;
  onClose: () => void;
  onApprove: () => void;
  onDeny: () => void;
  onRequestInfo: () => void;
}

const reasonColor: Record<string, string> = {
  Medical: "bg-red-50 text-red-700 border-red-200",
  Legal: "bg-purple-50 text-purple-700 border-purple-200",
  Financial: "bg-blue-50 text-blue-700 border-blue-200",
  Death: "bg-gray-100 text-gray-700 border-gray-200",
  Incapacitation: "bg-orange-50 text-orange-700 border-orange-200",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function formatTime(min: number) {
  if (min < 0) return `${Math.abs(min)}m overdue`;
  if (min < 60) return `${min}m left`;
  return `${Math.floor(min / 60)}h ${min % 60}m left`;
}

export function VerificationDetailModal({ request, onClose, onApprove, onDeny, onRequestInfo }: Props) {
  const [agentNote, setAgentNote] = useState("");
  const rColor = reasonColor[request.reason] ?? "bg-gray-50 text-gray-700 border-gray-200";
  const isPending = request.status === "pending" || request.status === "info_requested";
  const docsUploaded = request.documents.filter(d => d.uploaded).length;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="font-mono text-[#0f4c75]">{request.id}</span>
            <Badge className={`text-xs border ${rColor}`}>{request.reason}</Badge>
            <Badge className={`text-xs border-0 ml-auto ${request.timeLeftMinutes < 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
              {formatTime(request.timeLeftMinutes)}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Parties */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl border p-3 space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Requestor</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold">
                  {request.requestorName[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold">{request.requestorName}</p>
                  <p className="text-xs text-muted-foreground">{request.requestorRelation}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{request.requestorEmail}</p>
            </div>
            <div className="bg-gray-50 rounded-xl border p-3 space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Account Holder</p>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-semibold">{request.userName}</p>
                  <p className="text-xs text-muted-foreground">{request.userEmail}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> Requested: {formatDate(request.requestedAt)}
              </p>
            </div>
          </div>

          {/* Documents */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Documents ({docsUploaded}/{request.documents.length})
            </p>
            <div className="space-y-2">
              {request.documents.map(doc => (
                <div key={doc.name} className={`flex items-center justify-between p-2.5 rounded-lg border ${doc.uploaded ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                  <div className="flex items-center gap-2">
                    {doc.uploaded ? <FileCheck className="h-4 w-4 text-green-600" /> : <FileX className="h-4 w-4 text-red-500" />}
                    <span className="text-sm font-medium">{doc.name}</span>
                    <Badge variant="outline" className="text-xs uppercase">{doc.type}</Badge>
                  </div>
                  <Badge className={`text-xs border-0 ${doc.uploaded ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {doc.uploaded ? "Uploaded" : "Missing"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-xs font-semibold text-amber-700 mb-1">Case Notes</p>
            <p className="text-sm text-gray-700 leading-relaxed">{request.notes}</p>
          </div>

          {/* Agent note */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Add Agent Note</p>
            <Textarea placeholder="Add your verification notes here…" rows={3} className="text-sm"
              value={agentNote} onChange={e => setAgentNote(e.target.value)} />
          </div>

          {/* Action buttons */}
          {isPending ? (
            <div className="grid grid-cols-2 gap-2">
              <Button className="bg-green-600 hover:bg-green-700 gap-1.5" onClick={onApprove}>
                <CheckCircle2 className="h-4 w-4" /> Approve Access
              </Button>
              <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 gap-1.5" onClick={onDeny}>
                <XCircle className="h-4 w-4" /> Deny Access
              </Button>
              <Button variant="outline" className="text-purple-600 border-purple-200 hover:bg-purple-50 gap-1.5" onClick={onRequestInfo}>
                <Info className="h-4 w-4" /> Request More Info
              </Button>
              <Button variant="outline" className="text-orange-600 border-orange-200 hover:bg-orange-50 gap-1.5">
                <ArrowUpCircle className="h-4 w-4" /> Escalate
              </Button>
            </div>
          ) : (
            <div className="flex justify-end">
              <Button variant="outline" onClick={onClose}>Close</Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
