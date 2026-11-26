"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ChevronUp, ChevronDown, Eye, CheckCircle2, XCircle,
  Info, ArrowUpCircle, FileCheck, FileX, Clock, User,
} from "lucide-react";
import type { VerificationRequest, VerificationStatus, VQSortKey } from "./verification-queue-client";

interface Props {
  requests: VerificationRequest[];
  sortKey: VQSortKey; setSortKey: (v: VQSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  onViewDetail: (r: VerificationRequest) => void;
  onUpdateStatus: (id: string, s: VerificationStatus) => void;
}

const statusConfig: Record<VerificationStatus, { badge: string; label: string }> = {
  pending:        { badge: "bg-amber-100 text-amber-700",  label: "Pending" },
  approved:       { badge: "bg-green-100 text-green-700",  label: "Approved" },
  denied:         { badge: "bg-red-100 text-red-700",      label: "Denied" },
  info_requested: { badge: "bg-purple-100 text-purple-700",label: "Info Requested" },
};

const reasonConfig: Record<string, { color: string; bg: string }> = {
  Medical:        { color: "text-red-600",    bg: "bg-red-50" },
  Legal:          { color: "text-purple-600", bg: "bg-purple-50" },
  Financial:      { color: "text-blue-600",   bg: "bg-blue-50" },
  Death:          { color: "text-gray-700",   bg: "bg-gray-100" },
  Incapacitation: { color: "text-orange-600", bg: "bg-orange-50" },
};

const priorityDot: Record<string, string> = {
  urgent: "bg-red-500 animate-pulse",
  high:   "bg-orange-500",
  normal: "bg-gray-400",
};

function formatTime(min: number) {
  if (min < 0) return `${Math.abs(min)}m overdue`;
  if (min < 60) return `${min}m left`;
  return `${Math.floor(min / 60)}h ${min % 60}m left`;
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff / 60)}h ago`;
}

export function VerificationTable({ requests, sortKey, setSortKey, sortDir, setSortDir, onViewDetail, onUpdateStatus }: Props) {
  const SortBtn = ({ col, label }: { col: VQSortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("asc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors">
      {label}
      {sortKey === col ? sortDir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  if (requests.length === 0) {
    return <div className="bg-white border rounded-xl px-4 py-16 text-center text-gray-400">No verification requests match your filters.</div>;
  }

  return (
    <div className="space-y-3">
      {requests.map(req => {
        const sCfg = statusConfig[req.status];
        const rCfg = reasonConfig[req.reason] ?? { color: "text-gray-600", bg: "bg-gray-50" };
        const docsUploaded = req.documents.filter(d => d.uploaded).length;
        const docsTotal = req.documents.length;
        const allDocs = docsUploaded === docsTotal;
        const isPending = req.status === "pending" || req.status === "info_requested";

        return (
          <div key={req.id} className="bg-white border rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
            {/* Priority bar */}
            <div className={`h-1.5 ${req.priority === "urgent" ? "bg-red-500" : req.priority === "high" ? "bg-orange-400" : "bg-gray-300"}`} />

            <div className="p-4 space-y-3">
              {/* Header row */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${priorityDot[req.priority]}`} />
                  <span className="font-mono text-sm font-bold text-[#0f4c75]">{req.id}</span>
                  <Badge className={`text-xs border-0 ${sCfg.badge}`}>{sCfg.label}</Badge>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${rCfg.bg} ${rCfg.color}`}>{req.reason}</span>
                  <Badge variant="outline" className="text-xs capitalize">{req.priority} priority</Badge>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => onViewDetail(req)}>
                    <Eye className="h-3 w-3" /> Details
                  </Button>
                  {isPending && (
                    <>
                      <Button size="sm" className="h-7 text-xs gap-1 bg-green-600 hover:bg-green-700"
                        onClick={() => onUpdateStatus(req.id, "approved")}>
                        <CheckCircle2 className="h-3 w-3" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => onUpdateStatus(req.id, "denied")}>
                        <XCircle className="h-3 w-3" /> Deny
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-purple-600 border-purple-200 hover:bg-purple-50"
                        onClick={() => onUpdateStatus(req.id, "info_requested")}>
                        <Info className="h-3 w-3" /> Request Info
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-orange-600 border-orange-200 hover:bg-orange-50">
                        <ArrowUpCircle className="h-3 w-3" /> Escalate
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {/* Requestor */}
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground font-medium">Requestor</p>
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                      {req.requestorName[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-900">{req.requestorName}</p>
                      <p className="text-xs text-muted-foreground">{req.requestorRelation}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{req.requestorEmail}</p>
                </div>

                {/* Account holder */}
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground font-medium">Account Holder</p>
                  <div className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-gray-900">{req.userName}</p>
                      <p className="text-xs text-muted-foreground">{req.userEmail}</p>
                    </div>
                  </div>
                </div>

                {/* Time */}
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground font-medium">Time Left</p>
                  <p className={`text-sm font-bold ${req.timeLeftMinutes < 0 ? "text-red-600" : req.timeLeftMinutes < 30 ? "text-amber-600" : "text-gray-700"}`}>
                    {formatTime(req.timeLeftMinutes)}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Requested {timeAgo(req.requestedAt)}
                  </p>
                  <p className="text-xs text-muted-foreground">{req.contactAttempts} contact attempt{req.contactAttempts !== 1 ? "s" : ""}</p>
                </div>

                {/* Documents */}
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-medium">Documents ({docsUploaded}/{docsTotal})</p>
                  {req.documents.map(doc => (
                    <div key={doc.name} className="flex items-center gap-1.5 text-xs">
                      {doc.uploaded
                        ? <FileCheck className="h-3 w-3 text-green-500 shrink-0" />
                        : <FileX className="h-3 w-3 text-red-400 shrink-0" />}
                      <span className={doc.uploaded ? "text-gray-700" : "text-red-500"}>{doc.name}</span>
                    </div>
                  ))}
                  {!allDocs && (
                    <p className="text-xs text-red-500 font-medium">Missing documents</p>
                  )}
                </div>
              </div>

              {/* Notes */}
              {req.notes && (
                <div className="bg-gray-50 rounded-lg px-3 py-2 border text-xs text-gray-600 leading-relaxed">
                  <span className="font-semibold text-gray-700">Note: </span>{req.notes}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
