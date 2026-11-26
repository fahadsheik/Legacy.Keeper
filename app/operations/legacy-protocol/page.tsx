export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getOpsUserFromCookie } from "@/lib/operations/auth";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { LegacyProtocolTable } from "@/components/operations/legacy-protocol-table";
import type { LegacyProtocol } from "@/lib/pocketbase/types";

// Statuses that are actionable / visible in the Operations Dashboard.
// Requirements 2.1 and 5.1.
const ACTIVE_STATUSES = [
  "reported",
  "acknowledged",
  "confirmed",
  "certificate_uploaded",
  "verified",
];

export interface LegacyProtocolRow extends LegacyProtocol {
  ownerName: string;
  trusteeName: string;
}

export default async function LegacyProtocolPage() {
  // -----------------------------------------------------------------------
  // Auth guard — same pattern as all other operations pages.
  // The layout also checks, but we guard here too for defence-in-depth.
  // -----------------------------------------------------------------------
  const user = await getOpsUserFromCookie();
  if (!user) redirect("/admin/login");

  // -----------------------------------------------------------------------
  // Fetch all legacy_protocols records whose status is actionable.
  // -----------------------------------------------------------------------
  let protocols: LegacyProtocolRow[] = [];

  try {
    const pb = await getAuthenticatedPocketBase();

    // Build a filter expression: status = "reported" || status = "acknowledged" || …
    const statusFilter = ACTIVE_STATUSES.map(
      (s) => `protocol_status = "${s}"`
    ).join(" || ");

    const records = await pb
      .collection("legacy_protocols")
      .getFullList<LegacyProtocol>({
        filter: statusFilter,
        sort: "-reported_at",
      });

    // Enrich each record with owner and trustee names.
    // We batch-fetch users and trustees to avoid N+1 queries where possible,
    // but fall back to individual fetches when the record set is small.
    protocols = await Promise.all(
      records.map(async (protocol) => {
        let ownerName = protocol.owner_id;
        let trusteeName = protocol.trustee_id;

        // Fetch owner name from users collection
        try {
          const owner = await pb
            .collection("users")
            .getOne(protocol.owner_id, { fields: "id,name,email" });
          ownerName = owner.name || owner.email || protocol.owner_id;
        } catch (err) {
          console.error(
            `[LegacyProtocolPage] Failed to fetch owner ${protocol.owner_id}:`,
            err
          );
        }

        // Fetch trustee name from trustees collection
        try {
          const trustee = await pb
            .collection("trustees")
            .getOne(protocol.trustee_id, { fields: "id,name,email" });
          trusteeName = trustee.name || trustee.email || protocol.trustee_id;
        } catch (err) {
          console.error(
            `[LegacyProtocolPage] Failed to fetch trustee ${protocol.trustee_id}:`,
            err
          );
        }

        return { ...protocol, ownerName, trusteeName };
      })
    );
  } catch (err) {
    console.error("[LegacyProtocolPage] Failed to fetch legacy protocols:", err);
    // Render the page with an empty list rather than crashing.
    protocols = [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Legacy Protocol</h1>
        <p className="text-muted-foreground mt-1">
          Review and act on incident reports submitted by trustees. Acknowledge
          reports, verify uploaded certificates, and release legacy data to
          nominees.
        </p>
      </div>

      <LegacyProtocolTable protocols={protocols} adminUserId={user.id} />
    </div>
  );
}
