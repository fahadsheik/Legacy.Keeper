"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { sendMail } from "@/lib/mailer"
import type { LegacyProtocol } from "@/lib/pocketbase/types"

// ---------------------------------------------------------------------------
// reportIncident
// ---------------------------------------------------------------------------
// Requirements: 1.3, 1.4, 1.5, 1.6, 7.1, 7.3
//
// Called by a Trustee to report that the Owner has passed away or is
// incapacitated.  The action:
//   1. Verifies the trustee is linked to the owner via an accepted trustee record.
//   2. Checks the owner's protocol_status is "none" (or absent) — prevents
//      duplicate reports.
//   3. Creates a legacy_protocols record with protocol_status = "reported".
//   4. Updates the owner's protocol_status to "reported" in the users collection.
//   5. Creates a superadmin notification in the notifications collection.
//   6. Sends an alert email to the operations team (fire-and-forget).
// ---------------------------------------------------------------------------
export async function reportIncident(
  ownerUserId: string,
  trusteeId: string,
): Promise<{ success: true; protocolId: string } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 1. Verify the trustee is linked to the owner via an accepted record
    //    (Requirement 7.1)
    // ------------------------------------------------------------------
    let trusteeRecords: any[]
    try {
      trusteeRecords = await pb.collection("trustees").getFullList({
        filter: `user_id = "${ownerUserId}" && id = "${trusteeId}" && status = "accepted"`,
      })
    } catch (err: any) {
      console.error("[reportIncident] Failed to query trustees:", err)
      return { success: false, error: "Failed to verify trustee relationship." }
    }

    if (trusteeRecords.length === 0) {
      return {
        success: false,
        error: "You are not an accepted trustee for this owner.",
      }
    }

    const trusteeRecord = trusteeRecords[0]

    // ------------------------------------------------------------------
    // 2. Check owner's protocol_status is "none" / empty / undefined
    //    (Requirement 7.3 — sequence guard)
    // ------------------------------------------------------------------
    let ownerRecord: any
    try {
      ownerRecord = await pb.collection("users").getOne(ownerUserId)
    } catch (err: any) {
      console.error("[reportIncident] Failed to fetch owner:", err)
      return { success: false, error: "Owner not found." }
    }

    const currentStatus: string = ownerRecord.protocol_status ?? ""
    if (currentStatus && currentStatus !== "none") {
      return {
        success: false,
        error: `An incident has already been reported for this owner (current status: ${currentStatus}).`,
      }
    }

    // ------------------------------------------------------------------
    // 3. Create legacy_protocols record
    //    (Requirements 1.3, 8.1)
    // ------------------------------------------------------------------
    const reportedAt = new Date().toISOString()

    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").create({
        owner_id: ownerUserId,
        trustee_id: trusteeId,
        protocol_status: "reported",
        reported_at: reportedAt,
      })
    } catch (err: any) {
      console.error("[reportIncident] Failed to create legacy_protocols record:", err)
      return { success: false, error: "Failed to create incident report." }
    }

    // ------------------------------------------------------------------
    // 4. Update owner's protocol_status to "reported"
    //    (Requirements 1.3, 8.2)
    // ------------------------------------------------------------------
    try {
      await pb.collection("users").update(ownerUserId, {
        protocol_status: "reported",
      })
    } catch (err: any) {
      console.error("[reportIncident] Failed to update owner protocol_status:", err)
      // Attempt to clean up the protocol record so state stays consistent
      try {
        await pb.collection("legacy_protocols").delete(protocolRecord.id)
      } catch {
        // Best-effort cleanup
      }
      return { success: false, error: "Failed to update owner status." }
    }

    // ------------------------------------------------------------------
    // 5. Create superadmin notification
    //    (Requirement 1.4)
    // ------------------------------------------------------------------
    const ownerName: string = ownerRecord.name || ownerRecord.email || ownerUserId
    const trusteeName: string = trusteeRecord.name || trusteeRecord.email || trusteeId

    try {
      // Find superadmin users to notify (users with admin_user_roles records)
      const adminRoles = await pb.collection("admin_user_roles").getFullList()
      for (const adminRole of adminRoles) {
        try {
          await pb.collection("notifications").create({
            user_id: adminRole.user_id,
            title: "Legacy Protocol: Incident Reported",
            message: `Trustee ${trusteeName} has reported an incident for owner ${ownerName}. Reported at: ${new Date(reportedAt).toLocaleString()}.`,
            type: "alert",
            is_read: false,
            data: {
              protocolId: protocolRecord.id,
              ownerUserId,
              trusteeId,
              ownerName,
              trusteeName,
              reportedAt,
            },
          })
        } catch (notifErr: any) {
          console.error("[reportIncident] Failed to create notification for admin:", adminRole.user_id, notifErr)
          // Non-fatal — continue
        }
      }
    } catch (err: any) {
      console.error("[reportIncident] Failed to query admin_user_roles for notifications:", err)
      // Non-fatal — notification failure must not block the main action
    }

    // ------------------------------------------------------------------
    // 6. Send alert email to operations team — fire-and-forget
    //    (Requirements 1.5, 1.6)
    // ------------------------------------------------------------------
    const operationsEmail =
      process.env.OPERATIONS_EMAIL ?? process.env.SMTP_FROM ?? ""

    if (operationsEmail) {
      const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/operations/legacy-protocol`

      const emailHtml = buildIncidentReportedEmail({
        trusteeName,
        ownerName,
        reportedAt,
        dashboardUrl,
      })

      // Fire-and-forget — do NOT await
      sendMail({
        to: operationsEmail,
        subject: `[Legacy Keeper] Incident Reported — ${ownerName}`,
        html: emailHtml,
        text: `Trustee ${trusteeName} has reported an incident for owner ${ownerName} at ${reportedAt}. Review it here: ${dashboardUrl}`,
      }).catch((err: any) => {
        console.error("[reportIncident] Failed to send operations alert email:", err)
      })
    }

    return { success: true, protocolId: protocolRecord.id }
  } catch (err: any) {
    console.error("[reportIncident] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// acknowledgeIncident
// ---------------------------------------------------------------------------
// Requirements: 2.3, 2.4, 2.5, 2.6, 7.2, 7.3
//
// Called by a Superadmin to acknowledge a reported incident.  The action:
//   1. Verifies the caller has an admin_user_roles record (Requirement 7.2).
//   2. Fetches the legacy_protocols record by protocolId.
//   3. Checks protocol_status is "reported" — rejects if not (Requirement 7.3).
//   4. Updates protocol_status to "acknowledged", sets acknowledged_at and
//      acknowledged_by (Requirement 2.3).
//   5. Updates the owner's protocol_status to "acknowledged" in users collection.
//   6. Creates a notification for the trustee (Requirement 2.4).
//   7. Sends an email to the trustee's email address — fire-and-forget
//      (Requirements 2.5, 2.6).
// ---------------------------------------------------------------------------
export async function acknowledgeIncident(
  protocolId: string,
  adminUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 1. Verify caller has an admin_user_roles record
    //    (Requirement 7.2)
    // ------------------------------------------------------------------
    let adminRoles: any[]
    try {
      adminRoles = await pb.collection("admin_user_roles").getFullList({
        filter: `user_id = "${adminUserId}"`,
      })
    } catch (err: any) {
      console.error("[acknowledgeIncident] Failed to query admin_user_roles:", err)
      return { success: false, error: "Failed to verify admin permissions." }
    }

    if (adminRoles.length === 0) {
      return {
        success: false,
        error: "You do not have permission to perform this action.",
      }
    }

    // ------------------------------------------------------------------
    // 2. Fetch the legacy_protocols record
    // ------------------------------------------------------------------
    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    } catch (err: any) {
      console.error("[acknowledgeIncident] Failed to fetch legacy_protocols record:", err)
      return { success: false, error: "Incident report not found." }
    }

    // ------------------------------------------------------------------
    // 3. Sequence guard — must be "reported" before acknowledging
    //    (Requirement 7.3)
    // ------------------------------------------------------------------
    if (protocolRecord.protocol_status !== "reported") {
      return {
        success: false,
        error: `Cannot acknowledge: current status is "${protocolRecord.protocol_status}" (expected "reported").`,
      }
    }

    const acknowledgedAt = new Date().toISOString()

    // ------------------------------------------------------------------
    // 4. Update legacy_protocols record
    //    (Requirement 2.3)
    // ------------------------------------------------------------------
    try {
      await pb.collection("legacy_protocols").update(protocolId, {
        protocol_status: "acknowledged",
        acknowledged_at: acknowledgedAt,
        acknowledged_by: adminUserId,
      })
    } catch (err: any) {
      console.error("[acknowledgeIncident] Failed to update legacy_protocols record:", err)
      return { success: false, error: "Failed to update incident report status." }
    }

    // ------------------------------------------------------------------
    // 5. Update owner's protocol_status to "acknowledged"
    // ------------------------------------------------------------------
    const ownerUserId: string = protocolRecord.owner_id
    try {
      await pb.collection("users").update(ownerUserId, {
        protocol_status: "acknowledged",
      })
    } catch (err: any) {
      console.error("[acknowledgeIncident] Failed to update owner protocol_status:", err)
      // Attempt to roll back the protocol record update
      try {
        await pb.collection("legacy_protocols").update(protocolId, {
          protocol_status: "reported",
          acknowledged_at: null,
          acknowledged_by: null,
        })
      } catch {
        // Best-effort rollback
      }
      return { success: false, error: "Failed to update owner status." }
    }

    // ------------------------------------------------------------------
    // 6. Create notification for the trustee
    //    (Requirement 2.4)
    // ------------------------------------------------------------------
    const trusteeId: string = protocolRecord.trustee_id

    // Fetch trustee record to get their name, email, and linked user_id
    let trusteeRecord: any
    try {
      trusteeRecord = await pb.collection("trustees").getOne(trusteeId)
    } catch (err: any) {
      console.error("[acknowledgeIncident] Failed to fetch trustee record:", err)
      // Non-fatal — continue without trustee details
    }

    const trusteeName: string = trusteeRecord?.name || trusteeRecord?.email || trusteeId
    const trusteeEmail: string = trusteeRecord?.email || ""

    // Find the trustee's user account (if they have one) to send the notification
    let trusteeUserId: string | null = null
    if (trusteeEmail) {
      try {
        const trusteeUsers = await pb.collection("users").getFullList({
          filter: `email = "${trusteeEmail}"`,
        })
        if (trusteeUsers.length > 0) {
          trusteeUserId = trusteeUsers[0].id
        }
      } catch (err: any) {
        console.error("[acknowledgeIncident] Failed to look up trustee user account:", err)
        // Non-fatal
      }
    }

    // Fetch owner name for notification message
    let ownerName = ownerUserId
    try {
      const ownerRecord = await pb.collection("users").getOne(ownerUserId)
      ownerName = ownerRecord.name || ownerRecord.email || ownerUserId
    } catch {
      // Non-fatal
    }

    if (trusteeUserId) {
      try {
        await pb.collection("notifications").create({
          user_id: trusteeUserId,
          title: "Legacy Protocol: Report Acknowledged",
          message: `Your incident report for ${ownerName} has been acknowledged by the operations team. You may now proceed to confirm the incident type.`,
          type: "alert",
          is_read: false,
          data: {
            protocolId,
            ownerUserId,
            trusteeId,
            ownerName,
            trusteeName,
            acknowledgedAt,
          },
        })
      } catch (err: any) {
        console.error("[acknowledgeIncident] Failed to create trustee notification:", err)
        // Non-fatal
      }
    }

    // ------------------------------------------------------------------
    // 7. Send email to trustee — fire-and-forget
    //    (Requirements 2.5, 2.6)
    // ------------------------------------------------------------------
    if (trusteeEmail) {
      const trusteeHubUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/trustee-hub`

      const emailHtml = buildAcknowledgedEmail({
        trusteeName,
        ownerName,
        acknowledgedAt,
        trusteeHubUrl,
      })

      // Fire-and-forget — do NOT await
      sendMail({
        to: trusteeEmail,
        subject: `[Legacy Keeper] Incident Report Acknowledged — ${ownerName}`,
        html: emailHtml,
        text: `Your incident report for ${ownerName} has been acknowledged. Please proceed to confirm the incident type in the Trustee Hub: ${trusteeHubUrl}`,
      }).catch((err: any) => {
        console.error("[acknowledgeIncident] Failed to send acknowledgement email to trustee:", err)
      })
    }

    return { success: true }
  } catch (err: any) {
    console.error("[acknowledgeIncident] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// Email template helper (inline — full template added to lib/email-templates.ts
// in task 3.1; this local version is used until that task is complete)
// ---------------------------------------------------------------------------
function buildIncidentReportedEmail({
  trusteeName,
  ownerName,
  reportedAt,
  dashboardUrl,
}: {
  trusteeName: string
  ownerName: string
  reportedAt: string
  dashboardUrl: string
}): string {
  const formattedDate = new Date(reportedAt).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  })

  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;margin:0;padding:0;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e1b4b 0%,#4f46e5 100%);padding:40px 40px 32px;text-align:center;">
      <div style="font-size:32px;margin-bottom:12px;">⚠️</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Incident Report Alert</p>
    </div>

    <div style="padding:40px;">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">An incident has been reported</h2>

      <div style="background:#fef3c7;border-left:4px solid #f59e0b;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#92400e;font-size:15px;">
          Trustee <strong>${trusteeName}</strong> has reported an incident for owner <strong>${ownerName}</strong>.
          Please review and acknowledge this report in the Operations Dashboard.
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Owner</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${ownerName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Reported by</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${trusteeName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Reported at</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${formattedDate}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Status</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600;color:#d97706;">Reported — Awaiting Acknowledgement</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:32px 0;">
        <a href="${dashboardUrl}" style="display:inline-block;padding:14px 32px;background:#4f46e5;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
          Review in Operations Dashboard
        </a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${dashboardUrl}" style="color:#4f46e5;">${dashboardUrl}</a>
      </p>
    </div>

    <div style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">This is an automated alert from the Legacy Keeper operations system.</p>
    </div>
  </div>
</body>
</html>`
}

function buildAcknowledgedEmail({
  trusteeName,
  ownerName,
  acknowledgedAt,
  trusteeHubUrl,
}: {
  trusteeName: string
  ownerName: string
  acknowledgedAt: string
  trusteeHubUrl: string
}): string {
  const formattedDate = new Date(acknowledgedAt).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  })

  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;margin:0;padding:0;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e1b4b 0%,#4f46e5 100%);padding:40px 40px 32px;text-align:center;">
      <div style="font-size:32px;margin-bottom:12px;">✅</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Incident Report Acknowledged</p>
    </div>

    <div style="padding:40px;">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Your report has been acknowledged</h2>

      <div style="background:#d1fae5;border-left:4px solid #10b981;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#065f46;font-size:15px;">
          Dear <strong>${trusteeName}</strong>, the operations team has acknowledged your incident report for <strong>${ownerName}</strong>.
          Please proceed to the Trustee Hub to confirm the incident type.
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Owner</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${ownerName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Acknowledged at</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${formattedDate}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Status</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600;color:#059669;">Acknowledged — Please Confirm Incident Type</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:32px 0;">
        <a href="${trusteeHubUrl}" style="display:inline-block;padding:14px 32px;background:#4f46e5;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
          Go to Trustee Hub
        </a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${trusteeHubUrl}" style="color:#4f46e5;">${trusteeHubUrl}</a>
      </p>
    </div>

    <div style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">This is an automated notification from the Legacy Keeper system.</p>
    </div>
  </div>
</body>
</html>`
}

// ---------------------------------------------------------------------------
// confirmIncident
// ---------------------------------------------------------------------------
// Requirements: 3.3, 7.1, 7.3
//
// Called by a Trustee to confirm the incident type after the superadmin has
// acknowledged the report.  The action:
//   1. Fetches the legacy_protocols record by protocolId.
//   2. Verifies the caller is the trustee linked to this protocol — finds the
//      trustee record where id = protocol.trustee_id, then looks up the user
//      by the trustee's email to confirm trusteeUserId matches (Requirement 7.1).
//   3. Checks protocol_status is "acknowledged" before updating (Requirement 7.3).
//   4. Updates protocol_status to "confirmed", sets incident_type and confirmed_at.
//   5. Updates the owner's protocol_status to "confirmed" in the users collection.
// ---------------------------------------------------------------------------
export async function confirmIncident(
  protocolId: string,
  incidentType: string,
  trusteeUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 1. Fetch the legacy_protocols record
    // ------------------------------------------------------------------
    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    } catch (err: any) {
      console.error("[confirmIncident] Failed to fetch legacy_protocols record:", err)
      return { success: false, error: "Incident report not found." }
    }

    // ------------------------------------------------------------------
    // 2. Verify caller is the trustee linked to this protocol
    //    (Requirement 7.1)
    //    - Fetch the trustee record where id = protocol.trustee_id
    //    - Look up the user by the trustee's email
    //    - Confirm that user's id matches trusteeUserId
    // ------------------------------------------------------------------
    const trusteeId: string = protocolRecord.trustee_id

    let trusteeRecord: any
    try {
      trusteeRecord = await pb.collection("trustees").getOne(trusteeId)
    } catch (err: any) {
      console.error("[confirmIncident] Failed to fetch trustee record:", err)
      return { success: false, error: "Trustee record not found." }
    }

    const trusteeEmail: string = trusteeRecord?.email || ""
    if (!trusteeEmail) {
      return { success: false, error: "Trustee has no email address on record." }
    }

    // Look up the user account by the trustee's email
    let trusteeUserRecords: any[]
    try {
      trusteeUserRecords = await pb.collection("users").getFullList({
        filter: `email = "${trusteeEmail}"`,
      })
    } catch (err: any) {
      console.error("[confirmIncident] Failed to look up trustee user account:", err)
      return { success: false, error: "Failed to verify trustee identity." }
    }

    if (trusteeUserRecords.length === 0) {
      return { success: false, error: "No user account found for this trustee." }
    }

    const resolvedTrusteeUserId: string = trusteeUserRecords[0].id
    if (resolvedTrusteeUserId !== trusteeUserId) {
      return {
        success: false,
        error: "You are not authorised to confirm this incident report.",
      }
    }

    // ------------------------------------------------------------------
    // 3. Sequence guard — must be "acknowledged" before confirming
    //    (Requirement 7.3)
    // ------------------------------------------------------------------
    if (protocolRecord.protocol_status !== "acknowledged") {
      return {
        success: false,
        error: `Cannot confirm: current status is "${protocolRecord.protocol_status}" (expected "acknowledged").`,
      }
    }

    const confirmedAt = new Date().toISOString()

    // ------------------------------------------------------------------
    // 4. Update legacy_protocols record
    //    (Requirement 3.3)
    // ------------------------------------------------------------------
    try {
      await pb.collection("legacy_protocols").update(protocolId, {
        protocol_status: "confirmed",
        incident_type: incidentType,
        confirmed_at: confirmedAt,
      })
    } catch (err: any) {
      console.error("[confirmIncident] Failed to update legacy_protocols record:", err)
      return { success: false, error: "Failed to update incident report status." }
    }

    // ------------------------------------------------------------------
    // 5. Update owner's protocol_status to "confirmed"
    // ------------------------------------------------------------------
    const ownerUserId: string = protocolRecord.owner_id
    try {
      await pb.collection("users").update(ownerUserId, {
        protocol_status: "confirmed",
      })
    } catch (err: any) {
      console.error("[confirmIncident] Failed to update owner protocol_status:", err)
      // Attempt to roll back the protocol record update
      try {
        await pb.collection("legacy_protocols").update(protocolId, {
          protocol_status: "acknowledged",
          incident_type: null,
          confirmed_at: null,
        })
      } catch {
        // Best-effort rollback
      }
      return { success: false, error: "Failed to update owner status." }
    }

    return { success: true }
  } catch (err: any) {
    console.error("[confirmIncident] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// uploadCertificate
// ---------------------------------------------------------------------------
// Requirements: 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 7.3
//
// Called by a Trustee to upload a supporting certificate after confirming the
// incident type.  The action:
//   1. Validates file type server-side: only pdf/jpg/jpeg/png allowed.
//   2. Validates file size server-side: max 10 MB.
//   3. Fetches the legacy_protocols record by protocolId.
//   4. Verifies the caller is the trustee linked to this protocol — same
//      pattern as confirmIncident: resolve trustee email → user account →
//      compare with trusteeUserId (Requirement 7.1).
//   5. Checks protocol_status is "confirmed" before updating (Requirement 7.3).
//   6. Stores the file in PocketBase on the certificate_file field via FormData.
//   7. Updates protocol_status to "certificate_uploaded", sets certificate_uploaded_at.
//   8. Updates the owner's protocol_status to "certificate_uploaded" in users collection.
//   9. Creates a superadmin notification in the notifications collection.
//  10. Sends email to operations email — fire-and-forget with console.error logging.
// ---------------------------------------------------------------------------
export async function uploadCertificate(
  protocolId: string,
  file: File,
  trusteeUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    // ------------------------------------------------------------------
    // 1. Validate file type server-side
    //    (Requirement 4.2, 4.6)
    // ------------------------------------------------------------------
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: "Invalid file type. Only PDF, JPG, JPEG, and PNG files are accepted.",
      }
    }

    // ------------------------------------------------------------------
    // 2. Validate file size server-side: max 10 MB
    //    (Requirement 4.2, 4.6)
    // ------------------------------------------------------------------
    const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB in bytes
    if (file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: "File size exceeds the 10 MB limit. Please upload a smaller file.",
      }
    }

    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 3. Fetch the legacy_protocols record
    // ------------------------------------------------------------------
    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    } catch (err: any) {
      console.error("[uploadCertificate] Failed to fetch legacy_protocols record:", err)
      return { success: false, error: "Incident report not found." }
    }

    // ------------------------------------------------------------------
    // 4. Verify caller is the trustee linked to this protocol
    //    (Requirement 7.1)
    //    - Fetch the trustee record where id = protocol.trustee_id
    //    - Look up the user by the trustee's email
    //    - Confirm that user's id matches trusteeUserId
    // ------------------------------------------------------------------
    const trusteeId: string = protocolRecord.trustee_id

    let trusteeRecord: any
    try {
      trusteeRecord = await pb.collection("trustees").getOne(trusteeId)
    } catch (err: any) {
      console.error("[uploadCertificate] Failed to fetch trustee record:", err)
      return { success: false, error: "Trustee record not found." }
    }

    const trusteeEmail: string = trusteeRecord?.email || ""
    if (!trusteeEmail) {
      return { success: false, error: "Trustee has no email address on record." }
    }

    // Look up the user account by the trustee's email
    let trusteeUserRecords: any[]
    try {
      trusteeUserRecords = await pb.collection("users").getFullList({
        filter: `email = "${trusteeEmail}"`,
      })
    } catch (err: any) {
      console.error("[uploadCertificate] Failed to look up trustee user account:", err)
      return { success: false, error: "Failed to verify trustee identity." }
    }

    if (trusteeUserRecords.length === 0) {
      return { success: false, error: "No user account found for this trustee." }
    }

    const resolvedTrusteeUserId: string = trusteeUserRecords[0].id
    if (resolvedTrusteeUserId !== trusteeUserId) {
      return {
        success: false,
        error: "You are not authorised to upload a certificate for this incident report.",
      }
    }

    // ------------------------------------------------------------------
    // 5. Sequence guard — must be "confirmed" before uploading certificate
    //    (Requirement 7.3)
    // ------------------------------------------------------------------
    if (protocolRecord.protocol_status !== "confirmed") {
      return {
        success: false,
        error: `Cannot upload certificate: current status is "${protocolRecord.protocol_status}" (expected "confirmed").`,
      }
    }

    const certificateUploadedAt = new Date().toISOString()

    // ------------------------------------------------------------------
    // 6. Store file in PocketBase on the certificate_file field via FormData
    //    (Requirement 4.3)
    // ------------------------------------------------------------------
    try {
      const formData = new FormData()
      formData.append("certificate_file", file, file.name)
      formData.append("protocol_status", "certificate_uploaded")
      formData.append("certificate_uploaded_at", certificateUploadedAt)

      await pb.collection("legacy_protocols").update(protocolId, formData)
    } catch (err: any) {
      console.error("[uploadCertificate] Failed to upload certificate file:", err)
      return { success: false, error: "Failed to upload certificate file." }
    }

    // ------------------------------------------------------------------
    // 8. Update owner's protocol_status to "certificate_uploaded"
    //    (Requirement 4.3)
    // ------------------------------------------------------------------
    const ownerUserId: string = protocolRecord.owner_id
    try {
      await pb.collection("users").update(ownerUserId, {
        protocol_status: "certificate_uploaded",
      })
    } catch (err: any) {
      console.error("[uploadCertificate] Failed to update owner protocol_status:", err)
      // Attempt to roll back the protocol record update
      try {
        await pb.collection("legacy_protocols").update(protocolId, {
          protocol_status: "confirmed",
          certificate_file: null,
          certificate_uploaded_at: null,
        })
      } catch {
        // Best-effort rollback
      }
      return { success: false, error: "Failed to update owner status." }
    }

    // ------------------------------------------------------------------
    // 9. Create superadmin notification
    //    (Requirement 4.4)
    // ------------------------------------------------------------------
    const trusteeName: string = trusteeRecord?.name || trusteeEmail || trusteeId
    const incidentType: string = protocolRecord.incident_type || "unknown"

    // Fetch owner name for notification message
    let ownerName = ownerUserId
    try {
      const ownerRecord = await pb.collection("users").getOne(ownerUserId)
      ownerName = ownerRecord.name || ownerRecord.email || ownerUserId
    } catch {
      // Non-fatal
    }

    try {
      const adminRoles = await pb.collection("admin_user_roles").getFullList()
      for (const adminRole of adminRoles) {
        try {
          await pb.collection("notifications").create({
            user_id: adminRole.user_id,
            title: "Legacy Protocol: Certificate Uploaded",
            message: `Trustee ${trusteeName} has uploaded a supporting certificate for owner ${ownerName}. Incident type: ${incidentType}. The certificate is ready for review.`,
            type: "alert",
            is_read: false,
            data: {
              protocolId,
              ownerUserId,
              trusteeId,
              ownerName,
              trusteeName,
              incidentType,
              certificateUploadedAt,
            },
          })
        } catch (notifErr: any) {
          console.error("[uploadCertificate] Failed to create notification for admin:", adminRole.user_id, notifErr)
          // Non-fatal — continue
        }
      }
    } catch (err: any) {
      console.error("[uploadCertificate] Failed to query admin_user_roles for notifications:", err)
      // Non-fatal
    }

    // ------------------------------------------------------------------
    // 10. Send email to operations — fire-and-forget
    //     (Requirements 4.5, 4.7)
    // ------------------------------------------------------------------
    const operationsEmail =
      process.env.OPERATIONS_EMAIL ?? process.env.SMTP_FROM ?? ""

    if (operationsEmail) {
      const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/operations/legacy-protocol`

      const emailHtml = buildCertificateUploadedEmail({
        trusteeName,
        ownerName,
        incidentType,
        certificateUploadedAt,
        dashboardUrl,
      })

      // Fire-and-forget — do NOT await
      sendMail({
        to: operationsEmail,
        subject: `[Legacy Keeper] Certificate Uploaded — ${ownerName}`,
        html: emailHtml,
        text: `Trustee ${trusteeName} has uploaded a supporting certificate for owner ${ownerName} (incident type: ${incidentType}). Review it here: ${dashboardUrl}`,
      }).catch((err: any) => {
        console.error("[uploadCertificate] Failed to send operations certificate email:", err)
      })
    }

    return { success: true }
  } catch (err: any) {
    console.error("[uploadCertificate] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// Email template helper for certificate uploaded notification
// ---------------------------------------------------------------------------
function buildCertificateUploadedEmail({
  trusteeName,
  ownerName,
  incidentType,
  certificateUploadedAt,
  dashboardUrl,
}: {
  trusteeName: string
  ownerName: string
  incidentType: string
  certificateUploadedAt: string
  dashboardUrl: string
}): string {
  const formattedDate = new Date(certificateUploadedAt).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  })

  const incidentLabel =
    incidentType === "death"
      ? "Death"
      : incidentType === "incapacitated"
        ? "Hospitalised / Incapacitated"
        : incidentType

  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;margin:0;padding:0;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e1b4b 0%,#4f46e5 100%);padding:40px 40px 32px;text-align:center;">
      <div style="font-size:32px;margin-bottom:12px;">📄</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Certificate Ready for Review</p>
    </div>

    <div style="padding:40px;">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">A supporting certificate has been uploaded</h2>

      <div style="background:#ede9fe;border-left:4px solid #7c3aed;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#4c1d95;font-size:15px;">
          Trustee <strong>${trusteeName}</strong> has uploaded a supporting certificate for owner <strong>${ownerName}</strong>.
          Please review the certificate in the Operations Dashboard.
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:160px;">Owner</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${ownerName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Trustee</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${trusteeName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Incident type</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${incidentLabel}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Uploaded at</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${formattedDate}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Status</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600;color:#7c3aed;">Certificate Uploaded — Awaiting Verification</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:32px 0;">
        <a href="${dashboardUrl}" style="display:inline-block;padding:14px 32px;background:#4f46e5;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
          Review in Operations Dashboard
        </a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${dashboardUrl}" style="color:#4f46e5;">${dashboardUrl}</a>
      </p>
    </div>

    <div style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">This is an automated alert from the Legacy Keeper operations system.</p>
    </div>
  </div>
</body>
</html>`
}

// ---------------------------------------------------------------------------
// verifyCertificate
// ---------------------------------------------------------------------------
// Requirements: 5.3, 7.2, 7.3
//
// Called by a Superadmin to verify the uploaded certificate and advance the
// protocol to the "verified" state.  The action:
//   1. Verifies the caller has an admin_user_roles record (Requirement 7.2).
//   2. Fetches the legacy_protocols record by protocolId.
//   3. Checks protocol_status is "certificate_uploaded" — rejects if not
//      (Requirement 7.3 — sequence guard).
//   4. Updates protocol_status to "verified", sets verified_at and verified_by
//      (Requirement 5.3).
//   5. Updates the owner's protocol_status to "verified" in the users collection.
// ---------------------------------------------------------------------------
export async function verifyCertificate(
  protocolId: string,
  adminUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 1. Verify caller has an admin_user_roles record
    //    (Requirement 7.2)
    // ------------------------------------------------------------------
    let adminRoles: any[]
    try {
      adminRoles = await pb.collection("admin_user_roles").getFullList({
        filter: `user_id = "${adminUserId}"`,
      })
    } catch (err: any) {
      console.error("[verifyCertificate] Failed to query admin_user_roles:", err)
      return { success: false, error: "Failed to verify admin permissions." }
    }

    if (adminRoles.length === 0) {
      return {
        success: false,
        error: "You do not have permission to perform this action.",
      }
    }

    // ------------------------------------------------------------------
    // 2. Fetch the legacy_protocols record
    // ------------------------------------------------------------------
    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    } catch (err: any) {
      console.error("[verifyCertificate] Failed to fetch legacy_protocols record:", err)
      return { success: false, error: "Incident report not found." }
    }

    // ------------------------------------------------------------------
    // 3. Sequence guard — must be "certificate_uploaded" before verifying
    //    (Requirement 7.3)
    // ------------------------------------------------------------------
    if (protocolRecord.protocol_status !== "certificate_uploaded") {
      return {
        success: false,
        error: `Cannot verify: current status is "${protocolRecord.protocol_status}" (expected "certificate_uploaded").`,
      }
    }

    const verifiedAt = new Date().toISOString()

    // ------------------------------------------------------------------
    // 4. Update legacy_protocols record
    //    (Requirement 5.3)
    // ------------------------------------------------------------------
    try {
      await pb.collection("legacy_protocols").update(protocolId, {
        protocol_status: "verified",
        verified_at: verifiedAt,
        verified_by: adminUserId,
      })
    } catch (err: any) {
      console.error("[verifyCertificate] Failed to update legacy_protocols record:", err)
      return { success: false, error: "Failed to update incident report status." }
    }

    // ------------------------------------------------------------------
    // 5. Update owner's protocol_status to "verified"
    // ------------------------------------------------------------------
    const ownerUserId: string = protocolRecord.owner_id
    try {
      await pb.collection("users").update(ownerUserId, {
        protocol_status: "verified",
      })
    } catch (err: any) {
      console.error("[verifyCertificate] Failed to update owner protocol_status:", err)
      // Attempt to roll back the protocol record update
      try {
        await pb.collection("legacy_protocols").update(protocolId, {
          protocol_status: "certificate_uploaded",
          verified_at: null,
          verified_by: null,
        })
      } catch {
        // Best-effort rollback
      }
      return { success: false, error: "Failed to update owner status." }
    }

    return { success: true }
  } catch (err: any) {
    console.error("[verifyCertificate] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// rejectCertificate
// ---------------------------------------------------------------------------
// Requirements: 5.4, 5.5, 5.6, 7.2, 7.3
//
// Called by a Superadmin to reject the uploaded certificate and revert the
// protocol back to the "confirmed" state so the trustee can re-upload.
// The action:
//   1. Verifies the caller has an admin_user_roles record (Requirement 7.2).
//   2. Fetches the legacy_protocols record by protocolId.
//   3. Checks protocol_status is "certificate_uploaded" — rejects if not
//      (Requirement 7.3 — sequence guard).
//   4. Updates protocol_status back to "confirmed", clears certificate_file
//      (Requirement 5.4).
//   5. Updates the owner's protocol_status to "confirmed" in the users collection.
//   6. Creates a notification for the trustee to re-upload (Requirement 5.4).
//   7. Sends an email to the trustee — fire-and-forget (Requirements 5.5, 5.6).
// ---------------------------------------------------------------------------
export async function rejectCertificate(
  protocolId: string,
  adminUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 1. Verify caller has an admin_user_roles record
    //    (Requirement 7.2)
    // ------------------------------------------------------------------
    let adminRoles: any[]
    try {
      adminRoles = await pb.collection("admin_user_roles").getFullList({
        filter: `user_id = "${adminUserId}"`,
      })
    } catch (err: any) {
      console.error("[rejectCertificate] Failed to query admin_user_roles:", err)
      return { success: false, error: "Failed to verify admin permissions." }
    }

    if (adminRoles.length === 0) {
      return {
        success: false,
        error: "You do not have permission to perform this action.",
      }
    }

    // ------------------------------------------------------------------
    // 2. Fetch the legacy_protocols record
    // ------------------------------------------------------------------
    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    } catch (err: any) {
      console.error("[rejectCertificate] Failed to fetch legacy_protocols record:", err)
      return { success: false, error: "Incident report not found." }
    }

    // ------------------------------------------------------------------
    // 3. Sequence guard — must be "certificate_uploaded" before rejecting
    //    (Requirement 7.3)
    // ------------------------------------------------------------------
    if (protocolRecord.protocol_status !== "certificate_uploaded") {
      return {
        success: false,
        error: `Cannot reject certificate: current status is "${protocolRecord.protocol_status}" (expected "certificate_uploaded").`,
      }
    }

    // ------------------------------------------------------------------
    // 4. Update legacy_protocols record — revert to "confirmed" and clear
    //    the certificate_file using PocketBase subtract syntax
    //    (Requirement 5.4)
    // ------------------------------------------------------------------
    // PocketBase file deletion: use "fieldName-": [filename] to remove a
    // specific file, or "fieldName-": [] to remove all files on the field.
    const existingCertificate: string | null = protocolRecord.certificate_file || null

    try {
      const updatePayload: Record<string, any> = {
        protocol_status: "confirmed",
        certificate_uploaded_at: null,
      }

      // Use the PocketBase subtract syntax to delete the stored file
      if (existingCertificate) {
        updatePayload["certificate_file-"] = [existingCertificate]
      }

      await pb.collection("legacy_protocols").update(protocolId, updatePayload)
    } catch (err: any) {
      console.error("[rejectCertificate] Failed to update legacy_protocols record:", err)
      return { success: false, error: "Failed to update incident report status." }
    }

    // ------------------------------------------------------------------
    // 5. Update owner's protocol_status to "confirmed"
    // ------------------------------------------------------------------
    const ownerUserId: string = protocolRecord.owner_id
    try {
      await pb.collection("users").update(ownerUserId, {
        protocol_status: "confirmed",
      })
    } catch (err: any) {
      console.error("[rejectCertificate] Failed to update owner protocol_status:", err)
      // Attempt to roll back the protocol record update
      try {
        await pb.collection("legacy_protocols").update(protocolId, {
          protocol_status: "certificate_uploaded",
        })
      } catch {
        // Best-effort rollback
      }
      return { success: false, error: "Failed to update owner status." }
    }

    // ------------------------------------------------------------------
    // 6. Create notification for the trustee to re-upload
    //    (Requirement 5.4)
    // ------------------------------------------------------------------
    const trusteeId: string = protocolRecord.trustee_id

    // Fetch trustee record to get their name and email
    let trusteeRecord: any
    try {
      trusteeRecord = await pb.collection("trustees").getOne(trusteeId)
    } catch (err: any) {
      console.error("[rejectCertificate] Failed to fetch trustee record:", err)
      // Non-fatal — continue without trustee details
    }

    const trusteeName: string = trusteeRecord?.name || trusteeRecord?.email || trusteeId
    const trusteeEmail: string = trusteeRecord?.email || ""

    // Find the trustee's user account (if they have one) to send the notification
    let trusteeUserId: string | null = null
    if (trusteeEmail) {
      try {
        const trusteeUsers = await pb.collection("users").getFullList({
          filter: `email = "${trusteeEmail}"`,
        })
        if (trusteeUsers.length > 0) {
          trusteeUserId = trusteeUsers[0].id
        }
      } catch (err: any) {
        console.error("[rejectCertificate] Failed to look up trustee user account:", err)
        // Non-fatal
      }
    }

    // Fetch owner name for notification message
    let ownerName = ownerUserId
    try {
      const ownerRecord = await pb.collection("users").getOne(ownerUserId)
      ownerName = ownerRecord.name || ownerRecord.email || ownerUserId
    } catch {
      // Non-fatal
    }

    if (trusteeUserId) {
      try {
        await pb.collection("notifications").create({
          user_id: trusteeUserId,
          title: "Legacy Protocol: Certificate Rejected",
          message: `Your supporting certificate for ${ownerName} has been rejected by the operations team. Please upload a new certificate in the Trustee Hub.`,
          type: "alert",
          is_read: false,
          data: {
            protocolId,
            ownerUserId,
            trusteeId,
            ownerName,
            trusteeName,
          },
        })
      } catch (err: any) {
        console.error("[rejectCertificate] Failed to create trustee notification:", err)
        // Non-fatal
      }
    }

    // ------------------------------------------------------------------
    // 7. Send email to trustee — fire-and-forget
    //    (Requirements 5.5, 5.6)
    // ------------------------------------------------------------------
    if (trusteeEmail) {
      const trusteeHubUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/trustee-hub`

      const emailHtml = buildCertificateRejectedEmail({
        trusteeName,
        ownerName,
        trusteeHubUrl,
      })

      // Fire-and-forget — do NOT await
      sendMail({
        to: trusteeEmail,
        subject: `[Legacy Keeper] Certificate Rejected — Action Required for ${ownerName}`,
        html: emailHtml,
        text: `Your supporting certificate for ${ownerName} has been rejected. Please upload a new certificate in the Trustee Hub: ${trusteeHubUrl}`,
      }).catch((err: any) => {
        console.error("[rejectCertificate] Failed to send rejection email to trustee:", err)
      })
    }

    return { success: true }
  } catch (err: any) {
    console.error("[rejectCertificate] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// Email template helper for certificate rejected notification
// ---------------------------------------------------------------------------
function buildCertificateRejectedEmail({
  trusteeName,
  ownerName,
  trusteeHubUrl,
}: {
  trusteeName: string
  ownerName: string
  trusteeHubUrl: string
}): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;margin:0;padding:0;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e1b4b 0%,#4f46e5 100%);padding:40px 40px 32px;text-align:center;">
      <div style="font-size:32px;margin-bottom:12px;">❌</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Certificate Rejected — Action Required</p>
    </div>

    <div style="padding:40px;">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Your certificate has been rejected</h2>

      <div style="background:#fee2e2;border-left:4px solid #ef4444;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#991b1b;font-size:15px;">
          Dear <strong>${trusteeName}</strong>, the supporting certificate you uploaded for <strong>${ownerName}</strong>
          has been rejected by the operations team. Please upload a new, valid certificate to continue the process.
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Owner</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${ownerName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Status</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600;color:#dc2626;">Certificate Rejected — Re-upload Required</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Next step</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;">Upload a new death certificate or medical certificate in the Trustee Hub.</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:32px 0;">
        <a href="${trusteeHubUrl}" style="display:inline-block;padding:14px 32px;background:#4f46e5;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
          Go to Trustee Hub
        </a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${trusteeHubUrl}" style="color:#4f46e5;">${trusteeHubUrl}</a>
      </p>
    </div>

    <div style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">This is an automated notification from the Legacy Keeper system.</p>
    </div>
  </div>
</body>
</html>`
}

// ---------------------------------------------------------------------------
// releaseLegacy
// ---------------------------------------------------------------------------
// Requirements: 6.2, 6.3, 6.4, 6.5, 6.6, 7.2, 7.3, 7.4
//
// Called by a Superadmin to release the owner's legacy data to their nominees
// after the certificate has been verified.  The action:
//   1. Verifies the caller has an admin_user_roles record (Requirement 7.2).
//   2. Fetches the legacy_protocols record by protocolId.
//   3. Checks protocol_status is "verified" before updating (Requirement 7.3 —
//      sequence guard).
//   4. Checks protocol_status is not already "released" (Requirement 7.4 —
//      immutability guard).
//   5. Updates protocol_status to "released", sets released_at and released_by
//      (Requirement 6.2).
//   6. Updates the owner's protocol_status to "released" in the users collection
//      (Requirement 6.2).
//   7. Fetches all accepted nominees for the owner from the nominees collection
//      (Requirement 6.3).
//   8. Creates a notification for each nominee (Requirement 6.4).
//   9. Sends an email to each nominee's email address — per-nominee error
//      logging, continue on failure (Requirements 6.5, 6.6).
// ---------------------------------------------------------------------------
export async function releaseLegacy(
  protocolId: string,
  adminUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 1. Verify caller has an admin_user_roles record
    //    (Requirement 7.2)
    // ------------------------------------------------------------------
    let adminRoles: any[]
    try {
      adminRoles = await pb.collection("admin_user_roles").getFullList({
        filter: `user_id = "${adminUserId}"`,
      })
    } catch (err: any) {
      console.error("[releaseLegacy] Failed to query admin_user_roles:", err)
      return { success: false, error: "Failed to verify admin permissions." }
    }

    if (adminRoles.length === 0) {
      return {
        success: false,
        error: "You do not have permission to perform this action.",
      }
    }

    // ------------------------------------------------------------------
    // 2. Fetch the legacy_protocols record
    // ------------------------------------------------------------------
    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    } catch (err: any) {
      console.error("[releaseLegacy] Failed to fetch legacy_protocols record:", err)
      return { success: false, error: "Incident report not found." }
    }

    // ------------------------------------------------------------------
    // 4. Immutability guard — reject if already "released"
    //    (Requirement 7.4)
    // ------------------------------------------------------------------
    if (protocolRecord.protocol_status === "released") {
      return {
        success: false,
        error: "Legacy has already been released. No further modifications are permitted.",
      }
    }

    // ------------------------------------------------------------------
    // 3. Sequence guard — must be "verified" before releasing
    //    (Requirement 7.3)
    // ------------------------------------------------------------------
    if (protocolRecord.protocol_status !== "verified") {
      return {
        success: false,
        error: `Cannot release: current status is "${protocolRecord.protocol_status}" (expected "verified").`,
      }
    }

    const releasedAt = new Date().toISOString()

    // ------------------------------------------------------------------
    // 5. Update legacy_protocols record
    //    (Requirement 6.2)
    // ------------------------------------------------------------------
    try {
      await pb.collection("legacy_protocols").update(protocolId, {
        protocol_status: "released",
        released_at: releasedAt,
        released_by: adminUserId,
      })
    } catch (err: any) {
      console.error("[releaseLegacy] Failed to update legacy_protocols record:", err)
      return { success: false, error: "Failed to update incident report status." }
    }

    // ------------------------------------------------------------------
    // 6. Update owner's protocol_status to "released"
    //    (Requirement 6.2)
    // ------------------------------------------------------------------
    const ownerUserId: string = protocolRecord.owner_id
    try {
      await pb.collection("users").update(ownerUserId, {
        protocol_status: "released",
      })
    } catch (err: any) {
      console.error("[releaseLegacy] Failed to update owner protocol_status:", err)
      // Attempt to roll back the protocol record update
      try {
        await pb.collection("legacy_protocols").update(protocolId, {
          protocol_status: "verified",
          released_at: null,
          released_by: null,
        })
      } catch {
        // Best-effort rollback
      }
      return { success: false, error: "Failed to update owner status." }
    }

    // Fetch owner name for notification messages
    let ownerName = ownerUserId
    try {
      const ownerRecord = await pb.collection("users").getOne(ownerUserId)
      ownerName = ownerRecord.name || ownerRecord.email || ownerUserId
    } catch {
      // Non-fatal
    }

    // ------------------------------------------------------------------
    // 7. Fetch all accepted nominees for the owner
    //    (Requirement 6.3)
    // ------------------------------------------------------------------
    let nominees: any[] = []
    try {
      nominees = await pb.collection("nominees").getFullList({
        filter: `user_id = "${ownerUserId}" && status = "accepted"`,
      })
    } catch (err: any) {
      console.error("[releaseLegacy] Failed to fetch nominees:", err)
      // Non-fatal — proceed without nominees (notifications/emails will be skipped)
    }

    const nomineeViewUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/nominee-view`

    // ------------------------------------------------------------------
    // 8 & 9. For each nominee: create notification and send email
    //        (Requirements 6.4, 6.5, 6.6)
    // ------------------------------------------------------------------
    for (const nominee of nominees) {
      const nomineeName: string = nominee.name || nominee.email || nominee.id
      const nomineeEmail: string = nominee.email || ""

      // 8. Create notification for the nominee
      //    Find the nominee's user account (if they have one)
      let nomineeUserId: string | null = null
      if (nomineeEmail) {
        try {
          const nomineeUsers = await pb.collection("users").getFullList({
            filter: `email = "${nomineeEmail}"`,
          })
          if (nomineeUsers.length > 0) {
            nomineeUserId = nomineeUsers[0].id
          }
        } catch (err: any) {
          console.error("[releaseLegacy] Failed to look up nominee user account for:", nomineeEmail, err)
          // Non-fatal — continue
        }
      }

      if (nomineeUserId) {
        try {
          await pb.collection("notifications").create({
            user_id: nomineeUserId,
            title: "Legacy Data Now Available",
            message: `The legacy data for ${ownerName} has been released and is now accessible to you. You can view it in the Nominee View.`,
            type: "alert",
            is_read: false,
            data: {
              protocolId,
              ownerUserId,
              ownerName,
              nomineeId: nominee.id,
              nomineeName,
              releasedAt,
              nomineeViewUrl,
            },
          })
        } catch (notifErr: any) {
          console.error("[releaseLegacy] Failed to create notification for nominee:", nomineeUserId, notifErr)
          // Non-fatal — continue to next nominee
        }
      }

      // 9. Send email to nominee — per-nominee error logging, continue on failure
      //    (Requirements 6.5, 6.6)
      if (nomineeEmail) {
        const emailHtml = buildLegacyReleasedEmail({
          nomineeName,
          ownerName,
          releasedAt,
          nomineeViewUrl,
        })

        sendMail({
          to: nomineeEmail,
          subject: `[Legacy Keeper] Legacy Data Available — ${ownerName}`,
          html: emailHtml,
          text: `Dear ${nomineeName}, the legacy data for ${ownerName} has been released and is now accessible to you. Visit the Nominee View here: ${nomineeViewUrl}`,
        }).catch((err: any) => {
          console.error("[releaseLegacy] Failed to send release email to nominee:", nomineeEmail, err)
        })
      }
    }

    return { success: true }
  } catch (err: any) {
    console.error("[releaseLegacy] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// Email template helper for legacy released notification to nominees
// ---------------------------------------------------------------------------
function buildLegacyReleasedEmail({
  nomineeName,
  ownerName,
  releasedAt,
  nomineeViewUrl,
}: {
  nomineeName: string
  ownerName: string
  releasedAt: string
  nomineeViewUrl: string
}): string {
  const formattedDate = new Date(releasedAt).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  })

  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;margin:0;padding:0;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e1b4b 0%,#4f46e5 100%);padding:40px 40px 32px;text-align:center;">
      <div style="font-size:32px;margin-bottom:12px;">🔓</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Legacy Data Released</p>
    </div>

    <div style="padding:40px;">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Important notice</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Legacy data is now available</h2>

      <div style="background:#d1fae5;border-left:4px solid #10b981;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#065f46;font-size:15px;">
          Dear <strong>${nomineeName}</strong>, the legacy data for <strong>${ownerName}</strong> has been officially
          released and is now accessible to you through the Nominee View.
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Owner</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${ownerName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Released at</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${formattedDate}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Status</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600;color:#059669;">Released — Data Accessible</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:32px 0;">
        <a href="${nomineeViewUrl}" style="display:inline-block;padding:14px 32px;background:#4f46e5;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
          Access Legacy Data
        </a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${nomineeViewUrl}" style="color:#4f46e5;">${nomineeViewUrl}</a>
      </p>
    </div>

    <div style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">This is an automated notification from the Legacy Keeper system.</p>
    </div>
  </div>
</body>
</html>`
}

// ---------------------------------------------------------------------------
// getProtocolByTrusteeToken
// ---------------------------------------------------------------------------
// Requirements: 1.7
//
// Used by the Trustee Hub to display the current protocol status for a given
// trustee invitation token.  The action:
//   1. Looks up the trustee record in the `trustees` collection where
//      `invitation_token = token`.
//   2. If no trustee found, returns { success: false, error: string }.
//   3. Looks up the `legacy_protocols` record where `trustee_id = trusteeRecord.id`.
//   4. If no protocol found, returns { success: true, protocol: null }
//      (no incident reported yet).
//   5. Returns { success: true, protocol: LegacyProtocol } with the protocol record.
// ---------------------------------------------------------------------------
export async function getProtocolByTrusteeToken(
  token: string,
): Promise<
  | { success: true; protocol: LegacyProtocol | null }
  | { success: false; error: string }
> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // ------------------------------------------------------------------
    // 1. Look up the trustee record by invitation_token
    // ------------------------------------------------------------------
    let trusteeRecords: any[]
    try {
      trusteeRecords = await pb.collection("trustees").getFullList({
        filter: `invitation_token = "${token}"`,
      })
    } catch (err: any) {
      console.error("[getProtocolByTrusteeToken] Failed to query trustees:", err)
      return { success: false, error: "Failed to look up trustee record." }
    }

    // ------------------------------------------------------------------
    // 2. If no trustee found, return error
    // ------------------------------------------------------------------
    if (trusteeRecords.length === 0) {
      return { success: false, error: "No trustee found for the provided token." }
    }

    const trusteeRecord = trusteeRecords[0]

    // ------------------------------------------------------------------
    // 3. Look up the legacy_protocols record for this trustee
    // ------------------------------------------------------------------
    let protocolRecords: any[]
    try {
      protocolRecords = await pb.collection("legacy_protocols").getFullList({
        filter: `trustee_id = "${trusteeRecord.id}"`,
        sort: "-created",
      })
    } catch (err: any) {
      console.error("[getProtocolByTrusteeToken] Failed to query legacy_protocols:", err)
      return { success: false, error: "Failed to look up protocol record." }
    }

    // ------------------------------------------------------------------
    // 4. If no protocol found, return success with null (no incident yet)
    // ------------------------------------------------------------------
    if (protocolRecords.length === 0) {
      return { success: true, protocol: null }
    }

    // ------------------------------------------------------------------
    // 5. Return the most recent protocol record
    // ------------------------------------------------------------------
    const protocol = protocolRecords[0] as LegacyProtocol

    return { success: true, protocol }
  } catch (err: any) {
    console.error("[getProtocolByTrusteeToken] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// reportIncidentWithCertificate
// ---------------------------------------------------------------------------
// New simplified flow: trustee selects incident type + uploads certificate
// in a single step. Creates the protocol record at "reported" status with
// the certificate already attached, ready for admin emergency approval.
// ---------------------------------------------------------------------------
export async function reportIncidentWithCertificate(
  ownerUserId: string,
  trusteeId: string,
  incidentType: string,
  file: File,
): Promise<{ success: true; protocolId: string } | { success: false; error: string }> {
  try {
    // Validate file
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: "Invalid file type. Only PDF, JPG, JPEG, and PNG files are accepted." }
    }
    if (file.size > 10 * 1024 * 1024) {
      return { success: false, error: "File size exceeds the 10 MB limit." }
    }

    const pb = await getAuthenticatedPocketBase()

    // Verify trustee is linked to owner
    const trusteeRecords = await pb.collection("trustees").getFullList({
      filter: `user_id = "${ownerUserId}" && id = "${trusteeId}" && status = "accepted"`,
    })
    if (trusteeRecords.length === 0) {
      return { success: false, error: "You are not an accepted trustee for this owner." }
    }
    const trusteeRecord = trusteeRecords[0]

    // Check owner's current status
    const ownerRecord = await pb.collection("users").getOne(ownerUserId)
    const currentStatus: string = ownerRecord.protocol_status ?? ""
    if (currentStatus && currentStatus !== "none") {
      return { success: false, error: `An incident has already been reported (current status: ${currentStatus}).` }
    }

    const reportedAt = new Date().toISOString()

    // Create protocol record with file in one FormData call
    const formData = new FormData()
    formData.append("owner_id", ownerUserId)
    formData.append("trustee_id", trusteeId)
    formData.append("protocol_status", "reported")
    formData.append("incident_type", incidentType)
    formData.append("reported_at", reportedAt)
    formData.append("certificate_file", file, file.name)

    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").create(formData)
    } catch (err: any) {
      console.error("[reportIncidentWithCertificate] Failed to create record:", err)
      return { success: false, error: "Failed to create incident report." }
    }

    // Update owner status
    await pb.collection("users").update(ownerUserId, { protocol_status: "reported" })

    // Notify admins
    const ownerName: string = ownerRecord.name || ownerRecord.email || ownerUserId
    const trusteeName: string = trusteeRecord.name || trusteeRecord.email || trusteeId
    try {
      const adminRoles = await pb.collection("admin_user_roles").getFullList()
      for (const adminRole of adminRoles) {
        try {
          await pb.collection("notifications").create({
            user_id: adminRole.user_id,
            title: "Emergency Approval Required",
            message: `Trustee ${trusteeName} has reported a ${incidentType === "death" ? "demise" : "hospitalisation"} incident for ${ownerName} and uploaded a certificate. Please review and approve.`,
            type: "alert",
            is_read: false,
            data: { protocolId: protocolRecord.id, ownerUserId, trusteeId, ownerName, trusteeName, incidentType, reportedAt },
          })
        } catch {}
      }
    } catch {}

    // Fire-and-forget email to ops
    const operationsEmail = process.env.OPERATIONS_EMAIL ?? process.env.SMTP_FROM ?? ""
    if (operationsEmail) {
      const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/operations/legacy-protocol`
      sendMail({
        to: operationsEmail,
        subject: `[Legacy Keeper] Emergency Approval Required — ${ownerName}`,
        html: buildIncidentReportedEmail({ trusteeName, ownerName, reportedAt, dashboardUrl }),
        text: `Trustee ${trusteeName} has reported an incident for ${ownerName}. Review: ${dashboardUrl}`,
      }).catch((err: any) => console.error("[reportIncidentWithCertificate] Email error:", err))
    }

    return { success: true, protocolId: protocolRecord.id }
  } catch (err: any) {
    console.error("[reportIncidentWithCertificate] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// approveEmergencyIncident
// ---------------------------------------------------------------------------
// Admin approves the incident report directly (skips the multi-step flow).
// Sets status to "verified" so the trustee can then release to nominees.
// ---------------------------------------------------------------------------
export async function approveEmergencyIncident(
  protocolId: string,
  adminUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    const adminRoles = await pb.collection("admin_user_roles").getFullList({
      filter: `user_id = "${adminUserId}"`,
    })
    if (adminRoles.length === 0) {
      return { success: false, error: "You do not have permission to perform this action." }
    }

    const protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    if (protocolRecord.protocol_status !== "reported") {
      return { success: false, error: `Cannot approve: current status is "${protocolRecord.protocol_status}".` }
    }

    const verifiedAt = new Date().toISOString()
    await pb.collection("legacy_protocols").update(protocolId, {
      protocol_status: "verified",
      verified_at: verifiedAt,
      verified_by: adminUserId,
      acknowledged_at: verifiedAt,
      acknowledged_by: adminUserId,
      confirmed_at: verifiedAt,
    })
    await pb.collection("users").update(protocolRecord.owner_id, { protocol_status: "verified" })

    // Notify trustee
    const trusteeRecord = await pb.collection("trustees").getOne(protocolRecord.trustee_id).catch(() => null)
    const trusteeEmail: string = trusteeRecord?.email || ""
    const trusteeName: string = trusteeRecord?.name || trusteeEmail || protocolRecord.trustee_id
    let ownerName = protocolRecord.owner_id
    try {
      const owner = await pb.collection("users").getOne(protocolRecord.owner_id)
      ownerName = owner.name || owner.email || ownerName
    } catch {}

    if (trusteeEmail) {
      try {
        const trusteeUsers = await pb.collection("users").getFullList({ filter: `email = "${trusteeEmail}"` })
        if (trusteeUsers.length > 0) {
          await pb.collection("notifications").create({
            user_id: trusteeUsers[0].id,
            title: "Incident Approved — You Can Now Notify Nominees",
            message: `Your incident report for ${ownerName} has been approved. You can now release the legacy data to nominees.`,
            type: "alert",
            is_read: false,
            data: { protocolId, ownerName, trusteeName },
          })
        }
      } catch {}

      const trusteeHubUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/trustee-hub`
      sendMail({
        to: trusteeEmail,
        subject: `[Legacy Keeper] Incident Approved — ${ownerName}`,
        html: `<p>Dear ${trusteeName}, your incident report for <strong>${ownerName}</strong> has been approved. You can now notify nominees by clicking "Report Incident to Nominees" in the Trustee Hub: <a href="${trusteeHubUrl}">${trusteeHubUrl}</a></p>`,
        text: `Your incident report for ${ownerName} has been approved. Go to the Trustee Hub to notify nominees: ${trusteeHubUrl}`,
      }).catch(() => {})
    }

    return { success: true }
  } catch (err: any) {
    console.error("[approveEmergencyIncident] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// rejectEmergencyIncident
// ---------------------------------------------------------------------------
// Admin rejects the incident report. Resets status to "none" so the trustee
// can re-submit with a corrected certificate.
// ---------------------------------------------------------------------------
export async function rejectEmergencyIncident(
  protocolId: string,
  adminUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    const adminRoles = await pb.collection("admin_user_roles").getFullList({
      filter: `user_id = "${adminUserId}"`,
    })
    if (adminRoles.length === 0) {
      return { success: false, error: "You do not have permission to perform this action." }
    }

    const protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    if (protocolRecord.protocol_status !== "reported") {
      return { success: false, error: `Cannot reject: current status is "${protocolRecord.protocol_status}".` }
    }

    // Clear certificate and reset to none so trustee can re-submit
    const existingCert: string | null = protocolRecord.certificate_file || null
    const updatePayload: Record<string, any> = { protocol_status: "none" }
    if (existingCert) updatePayload["certificate_file-"] = [existingCert]
    await pb.collection("legacy_protocols").update(protocolId, updatePayload)
    await pb.collection("users").update(protocolRecord.owner_id, { protocol_status: "none" })

    // Notify trustee
    const trusteeRecord = await pb.collection("trustees").getOne(protocolRecord.trustee_id).catch(() => null)
    const trusteeEmail: string = trusteeRecord?.email || ""
    const trusteeName: string = trusteeRecord?.name || trusteeEmail || protocolRecord.trustee_id
    let ownerName = protocolRecord.owner_id
    try {
      const owner = await pb.collection("users").getOne(protocolRecord.owner_id)
      ownerName = owner.name || owner.email || ownerName
    } catch {}

    if (trusteeEmail) {
      try {
        const trusteeUsers = await pb.collection("users").getFullList({ filter: `email = "${trusteeEmail}"` })
        if (trusteeUsers.length > 0) {
          await pb.collection("notifications").create({
            user_id: trusteeUsers[0].id,
            title: "Incident Report Rejected",
            message: `Your incident report for ${ownerName} was rejected. Please re-submit with a valid certificate.`,
            type: "alert",
            is_read: false,
            data: { protocolId, ownerName, trusteeName },
          })
        }
      } catch {}

      const trusteeHubUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/trustee-hub`
      sendMail({
        to: trusteeEmail,
        subject: `[Legacy Keeper] Incident Report Rejected — ${ownerName}`,
        html: `<p>Dear ${trusteeName}, your incident report for <strong>${ownerName}</strong> was rejected. Please re-submit with a valid certificate in the Trustee Hub: <a href="${trusteeHubUrl}">${trusteeHubUrl}</a></p>`,
        text: `Your incident report for ${ownerName} was rejected. Re-submit at: ${trusteeHubUrl}`,
      }).catch(() => {})
    }

    return { success: true }
  } catch (err: any) {
    console.error("[rejectEmergencyIncident] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// releaseLegacyByTrustee
// ---------------------------------------------------------------------------
// Called by the Trustee after admin approval (status = "verified").
// Verifies the caller is the trustee linked to this protocol, then releases.
// ---------------------------------------------------------------------------
export async function releaseLegacyByTrustee(
  protocolId: string,
  trusteeUserId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    const protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)

    // Verify caller is the linked trustee
    const trusteeRecord = await pb.collection("trustees").getOne(protocolRecord.trustee_id).catch(() => null)
    if (!trusteeRecord) return { success: false, error: "Trustee record not found." }

    const trusteeEmail: string = trusteeRecord.email || ""
    if (trusteeEmail) {
      const trusteeUsers = await pb.collection("users").getFullList({ filter: `email = "${trusteeEmail}"` })
      if (trusteeUsers.length === 0 || trusteeUsers[0].id !== trusteeUserId) {
        return { success: false, error: "You are not authorised to release this legacy." }
      }
    }

    if (protocolRecord.protocol_status === "released") {
      return { success: false, error: "Legacy has already been released." }
    }
    if (protocolRecord.protocol_status !== "verified") {
      return { success: false, error: `Cannot release: current status is "${protocolRecord.protocol_status}" (expected "verified").` }
    }

    const releasedAt = new Date().toISOString()
    await pb.collection("legacy_protocols").update(protocolId, {
      protocol_status: "released",
      released_at: releasedAt,
      released_by: trusteeUserId,
    })
    await pb.collection("users").update(protocolRecord.owner_id, { protocol_status: "released" })

    // Fetch owner name
    let ownerName = protocolRecord.owner_id
    try {
      const owner = await pb.collection("users").getOne(protocolRecord.owner_id)
      ownerName = owner.name || owner.email || ownerName
    } catch {}

    // Notify and email each nominee
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${protocolRecord.owner_id}" && status = "accepted"`,
    }).catch(() => [] as any[])

    const nomineeViewUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/nominee-view`

    for (const nominee of nominees) {
      const nomineeName: string = nominee.name || nominee.email || nominee.id
      const nomineeEmail: string = nominee.email || ""

      if (nomineeEmail) {
        try {
          const nomineeUsers = await pb.collection("users").getFullList({ filter: `email = "${nomineeEmail}"` })
          if (nomineeUsers.length > 0) {
            await pb.collection("notifications").create({
              user_id: nomineeUsers[0].id,
              title: "Legacy Data Now Available",
              message: `The legacy data for ${ownerName} has been released and is now accessible to you.`,
              type: "alert",
              is_read: false,
              data: { protocolId, ownerName, nomineeName, nomineeViewUrl },
            })
          }
        } catch {}

        sendMail({
          to: nomineeEmail,
          subject: `[Legacy Keeper] Legacy Data Available — ${ownerName}`,
          html: `<p>Dear ${nomineeName}, the legacy data for <strong>${ownerName}</strong> is now available. <a href="${nomineeViewUrl}">Access it here</a>.</p>`,
          text: `Dear ${nomineeName}, the legacy data for ${ownerName} is now available: ${nomineeViewUrl}`,
        }).catch((err: any) => console.error("[releaseLegacyByTrustee] Email error for", nomineeEmail, err))
      }
    }

    return { success: true }
  } catch (err: any) {
    console.error("[releaseLegacyByTrustee] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}

// ---------------------------------------------------------------------------
// revokeIncident
// ---------------------------------------------------------------------------
// Called by the Trustee to withdraw/delete their own incident report.
// Only allowed while status is "reported" (pending admin approval).
// Deletes the legacy_protocols record and resets the owner's protocol_status
// back to "none" so the trustee can re-submit if needed.
// ---------------------------------------------------------------------------
export async function revokeIncident(
  protocolId: string,
  trusteeId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // Fetch the protocol record
    let protocolRecord: any
    try {
      protocolRecord = await pb.collection("legacy_protocols").getOne(protocolId)
    } catch {
      return { success: false, error: "Incident report not found." }
    }

    // Only allow revocation while still pending (reported)
    if (protocolRecord.protocol_status !== "reported") {
      return {
        success: false,
        error: `Cannot revoke: the report has already been ${protocolRecord.protocol_status}. Contact the operations team.`,
      }
    }

    // Verify the caller is the trustee who submitted this report.
    // Compare directly against the trustee_id stored on the protocol record —
    // this works whether or not the trustee has a user account.
    if (protocolRecord.trustee_id !== trusteeId) {
      return { success: false, error: "You are not authorised to revoke this report." }
    }

    const trusteeRecord = await pb.collection("trustees").getOne(trusteeId).catch(() => null)

    // Delete the protocol record (PocketBase will also clean up the stored file)
    await pb.collection("legacy_protocols").delete(protocolId)

    // Reset owner's protocol_status back to "none"
    await pb.collection("users").update(protocolRecord.owner_id, {
      protocol_status: "none",
    })

    // Notify admins that the report was withdrawn
    try {
      let ownerName = protocolRecord.owner_id
      try {
        const owner = await pb.collection("users").getOne(protocolRecord.owner_id)
        ownerName = owner.name || owner.email || ownerName
      } catch {}

      const trusteeName = trusteeRecord.name || trusteeRecord.email || protocolRecord.trustee_id

      const adminRoles = await pb.collection("admin_user_roles").getFullList()
      for (const adminRole of adminRoles) {
        try {
          await pb.collection("notifications").create({
            user_id: adminRole.user_id,
            title: "Incident Report Withdrawn",
            message: `Trustee ${trusteeName} has withdrawn their incident report for ${ownerName}.`,
            type: "alert",
            is_read: false,
            data: { protocolId, ownerName, trusteeName },
          })
        } catch {}
      }
    } catch {}

    return { success: true }
  } catch (err: any) {
    console.error("[revokeIncident] Unexpected error:", err)
    return { success: false, error: err?.message ?? "An unexpected error occurred." }
  }
}
