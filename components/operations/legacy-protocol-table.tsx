"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { ResponsiveTable, ColumnDef } from "@/components/ui/responsive-table";
import {
  approveEmergencyIncident,
  rejectEmergencyIncident,
  releaseLegacy,
} from "@/app/actions/legacy-protocol";
import type { LegacyProtocolRow } from "@/app/operations/legacy-protocol/page";
import { FileText, ExternalLink, Loader2, CheckCircle2, XCircle } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  reported: "Pending Approval",
  acknowledged: "Acknowledged",
  confirmed: "Confirmed",
  certificate_uploaded: "Certificate Uploaded",
  verified: "Approved",
  released: "Released",
  none: "None",
};

const STATUS_CLASSES: Record<string, string> = {
  reported: "bg-amber-100 text-amber-700 border-amber-200",
  acknowledged: "bg-blue-100 text-blue-700 border-blue-200",
  confirmed: "bg-purple-100 text-purple-700 border-purple-200",
  certificate_uploaded: "bg-indigo-100 text-indigo-700 border-indigo-200",
  verified: "bg-green-100 text-green-700 border-green-200",
  released: "bg-gray-100 text-gray-600 border-gray-200",
};

const INCIDENT_LABELS: Record<string, string> = {
  death: "Demise",
  incapacitated: "Hospitalised / Incapacitated",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={`text-xs border ${STATUS_CLASSES[status] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
      {STATUS_LABELS[status] ?? status}
    </Badge>
  );
}

function buildCertificateUrl(recordId: string, filename: string): string {
  const pbUrl = process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "";
  return `${pbUrl}/api/files/legacy_protocols/${recordId}/${filename}`;
}

type ActionKey = "approve" | "reject" | "release";

interface Props {
  protocols: LegacyProtocolRow[];
  adminUserId: string;
}

/**
 * LegacyProtocolTable component with responsive layout
 * Validates: Requirements 12.3, 12.4, 17.4
 */
export function LegacyProtocolTable({ protocols, adminUserId }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState<Record<string, ActionKey | null>>({});

  function isLoading(id: string, key: ActionKey) { return loading[id] === key; }
  function anyLoading(id: string) { return loading[id] != null; }

  async function handleAction(
    protocolId: string,
    key: ActionKey,
    action: () => Promise<{ success: true } | { success: false; error: string }>,
    successMessage: string,
  ) {
    setLoading((prev) => ({ ...prev, [protocolId]: key }));
    try {
      const result = await action();
      if (result.success) {
        toast({ title: "Success", description: successMessage });
        router.refresh();
      } else {
        toast({ title: "Error", description: result.error ?? "An unexpected error occurred.", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Error", description: err?.message ?? "An unexpected error occurred.", variant: "destructive" });
    } finally {
      setLoading((prev) => ({ ...prev, [protocolId]: null }));
    }
  }

  if (protocols.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-12 text-center">
        <FileText className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm font-medium text-muted-foreground">No active legacy protocol incidents</p>
        <p className="text-xs text-muted-foreground/70 mt-1">Incident reports submitted by trustees will appear here.</p>
      </div>
    );
  }

  // Define table columns
  const columns: ColumnDef<LegacyProtocolRow>[] = [
    {
      id: "owner",
      header: "Owner",
      essential: true,
      cell: (protocol) => (
        <span className="font-medium text-sm text-gray-900">{protocol.ownerName}</span>
      ),
    },
    {
      id: "trustee",
      header: "Trustee",
      essential: true,
      cell: (protocol) => (
        <span className="text-sm text-gray-700">{protocol.trusteeName}</span>
      ),
    },
    {
      id: "incident",
      header: "Incident Type",
      cell: (protocol) => (
        <span className="text-sm text-gray-700">
          {protocol.incident_type
            ? INCIDENT_LABELS[protocol.incident_type] ?? protocol.incident_type
            : <span className="text-muted-foreground italic text-xs">—</span>}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      essential: true,
      cell: (protocol) => <StatusBadge status={protocol.protocol_status} />,
    },
    {
      id: "reported",
      header: "Reported At",
      cell: (protocol) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {protocol.reported_at
            ? new Date(protocol.reported_at).toLocaleString("en-IN", {
                day: "numeric", month: "short", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })
            : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Emergency Approvals",
      essential: true,
      cell: (protocol) => (
        <div className="flex flex-col gap-2 items-start">
          {/* reported → show certificate + Approve / Reject */}
          {protocol.protocol_status === "reported" && (
            <>
              {protocol.certificate_file ? (
                <a
                  href={buildCertificateUrl(protocol.id, protocol.certificate_file)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 underline underline-offset-2 mb-1"
                >
                  <FileText className="h-3.5 w-3.5" />
                  View Certificate
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-xs text-muted-foreground italic">No certificate attached</span>
              )}

              <div className="flex gap-1.5 flex-wrap">
                <Button
                  size="sm"
                  className="h-11 sm:h-7 text-xs bg-green-600 hover:bg-green-700 gap-1 min-w-[44px]"
                  disabled={anyLoading(protocol.id)}
                  onClick={() =>
                    handleAction(
                      protocol.id, "approve",
                      () => approveEmergencyIncident(protocol.id, adminUserId),
                      "Incident approved. Trustee can now notify nominees.",
                    )
                  }
                >
                  {isLoading(protocol.id, "approve")
                    ? <Loader2 className="h-3 w-3 animate-spin" />
                    : <CheckCircle2 className="h-3 w-3" />}
                  Approve
                </Button>

                <Button
                  size="sm"
                  variant="destructive"
                  className="h-11 sm:h-7 text-xs gap-1 min-w-[44px]"
                  disabled={anyLoading(protocol.id)}
                  onClick={() =>
                    handleAction(
                      protocol.id, "reject",
                      () => rejectEmergencyIncident(protocol.id, adminUserId),
                      "Incident rejected. Trustee has been notified.",
                    )
                  }
                >
                  {isLoading(protocol.id, "reject")
                    ? <Loader2 className="h-3 w-3 animate-spin" />
                    : <XCircle className="h-3 w-3" />}
                  Reject
                </Button>
              </div>
            </>
          )}

          {/* verified → Release Legacy (admin can also trigger this) */}
          {protocol.protocol_status === "verified" && (
            <>
              <span className="inline-flex items-center gap-1 text-xs text-green-700 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" /> Approved
              </span>
              <Button
                size="sm"
                className="h-11 sm:h-7 text-xs bg-purple-600 hover:bg-purple-700 gap-1 min-w-[44px]"
                disabled={anyLoading(protocol.id)}
                onClick={() =>
                  handleAction(
                    protocol.id, "release",
                    () => releaseLegacy(protocol.id, adminUserId),
                    "Legacy released to nominees.",
                  )
                }
              >
                {isLoading(protocol.id, "release") && <Loader2 className="h-3 w-3 animate-spin" />}
                Release Legacy
              </Button>
            </>
          )}

          {/* released */}
          {protocol.protocol_status === "released" && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-500 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> Released
            </span>
          )}

          {/* other statuses — no action */}
          {!["reported", "verified", "released"].includes(protocol.protocol_status) && (
            <span className="text-xs text-muted-foreground italic">—</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <ResponsiveTable
      data={protocols}
      columns={columns}
      keyExtractor={(protocol) => protocol.id}
      essentialColumns={["owner", "trustee", "status", "actions"]}
      enableExpand={true}
    />
  );
}
