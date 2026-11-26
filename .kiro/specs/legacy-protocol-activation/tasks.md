# Implementation Plan: Legacy Protocol Activation

## Overview

Implement a structured multi-step workflow for handling the death or incapacitation of a Legacy Keeper user. A trustee reports an incident from the Trustee Hub, the superadmin acknowledges and verifies a supporting certificate, and upon verification the owner's legacy data is released to their nominees.

## Tasks

- [x] 1. PocketBase schema and TypeScript types
  - [x] 1.1 Create `legacy_protocols` PocketBase migration
    - Fields: `owner_id` (text, required), `trustee_id` (text, required), `protocol_status` (text, default `reported`), `incident_type` (text, nullable), `certificate_file` (file, nullable), `reported_at` (text), `acknowledged_at` (text, nullable), `confirmed_at` (text, nullable), `certificate_uploaded_at` (text, nullable), `verified_at` (text, nullable), `released_at` (text, nullable), `acknowledged_by` (text, nullable), `verified_by` (text, nullable), `released_by` (text, nullable)
    - Collection rules: listRule/viewRule/createRule/updateRule = `""` (admin only)
    - _Requirements: 8.1_
  - [x] 1.2 Create migration to add `protocol_status` field (text, default `none`) to the `users` collection
    - _Requirements: 8.2_
  - [x] 1.3 Update `lib/pocketbase/types.ts` to add `LegacyProtocol` interface and update `User` type with `protocol_status` field
    - `LegacyProtocol` fields match the collection schema exactly
    - Export `LegacyProtocol` type alias
    - _Requirements: 8.3_

- [x] 2. Server actions for legacy protocol
  - [x] 2.1 Create `app/actions/legacy-protocol.ts` with `reportIncident(ownerUserId, trusteeId)` action
    - Verify the trustee is linked to the owner via an accepted trustee record
    - Check owner's `protocol_status` is `none` before creating
    - Create `legacy_protocols` record with `protocol_status = "reported"` and `reported_at = now()`
    - Update owner's `protocol_status` to `"reported"` in `users` collection
    - Create superadmin notification in `notifications` collection
    - Send email to `OPERATIONS_EMAIL` env var (fallback: `SMTP_FROM`) via `sendMail` — fire-and-forget with error logging
    - _Requirements: 1.3, 1.4, 1.5, 1.6, 7.1, 7.3_
  - [x] 2.2 Add `acknowledgeIncident(protocolId, adminUserId)` action to `app/actions/legacy-protocol.ts`
    - Verify caller has `admin_user_roles` record
    - Check `protocol_status` is `"reported"` before updating (sequence guard)
    - Update `protocol_status` to `"acknowledged"`, set `acknowledged_at` and `acknowledged_by`
    - Update owner's `protocol_status` to `"acknowledged"`
    - Create notification for the trustee
    - Send email to trustee's email — fire-and-forget with error logging
    - _Requirements: 2.3, 2.4, 2.5, 2.6, 7.2, 7.3_
  - [x] 2.3 Add `confirmIncident(protocolId, incidentType, trusteeUserId)` action
    - Verify caller is the trustee linked to this protocol
    - Check `protocol_status` is `"acknowledged"` before updating
    - Update `protocol_status` to `"confirmed"`, set `incident_type`, `confirmed_at`
    - Update owner's `protocol_status` to `"confirmed"`
    - _Requirements: 3.3, 7.1, 7.3_
  - [x] 2.4 Add `uploadCertificate(protocolId, file, trusteeUserId)` action
    - Validate file type (pdf/jpg/jpeg/png) and size (≤ 10 MB) server-side
    - Store file in PocketBase on the `legacy_protocols` record `certificate_file` field
    - Check `protocol_status` is `"confirmed"` before updating
    - Update `protocol_status` to `"certificate_uploaded"`, set `certificate_uploaded_at`
    - Update owner's `protocol_status` to `"certificate_uploaded"`
    - Create superadmin notification
    - Send email to operations email — fire-and-forget with error logging
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 7.3_
  - [x] 2.5 Add `verifyCertificate(protocolId, adminUserId)` action
    - Verify caller has `admin_user_roles` record
    - Check `protocol_status` is `"certificate_uploaded"` before updating
    - Update `protocol_status` to `"verified"`, set `verified_at` and `verified_by`
    - Update owner's `protocol_status` to `"verified"`
    - _Requirements: 5.3, 7.2, 7.3_
  - [x] 2.6 Add `rejectCertificate(protocolId, adminUserId)` action
    - Verify caller has `admin_user_roles` record
    - Check `protocol_status` is `"certificate_uploaded"` before updating
    - Update `protocol_status` back to `"confirmed"`, clear `certificate_file`
    - Update owner's `protocol_status` to `"confirmed"`
    - Create notification for trustee to re-upload
    - Send email to trustee — fire-and-forget with error logging
    - _Requirements: 5.4, 5.5, 5.6, 7.2, 7.3_
  - [x] 2.7 Add `releaseLegacy(protocolId, adminUserId)` action
    - Verify caller has `admin_user_roles` record
    - Check `protocol_status` is `"verified"` before updating
    - Check `protocol_status` is not already `"released"` (immutability guard)
    - Update `protocol_status` to `"released"`, set `released_at` and `released_by`
    - Update owner's `protocol_status` to `"released"`
    - Fetch all nominees for the owner; create a notification for each
    - Send email to each nominee — per-nominee error logging, continue on failure
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 6.6, 7.2, 7.3, 7.4_
  - [x] 2.8 Add `getProtocolByTrusteeToken(token)` action to fetch the protocol record for a given trustee invitation token
    - Used by the Trustee Hub to display current status
    - _Requirements: 1.7_

- [x] 3. Email templates for legacy protocol
  - [x] 3.1 Add `legacyIncidentReportedEmail(params)` to `lib/email-templates.ts`
    - Params: `trusteeName`, `ownerName`, `reportedAt`, `dashboardUrl`
    - Sent to operations email when incident is reported
    - _Requirements: 1.5_
  - [x] 3.2 Add `legacyAcknowledgedEmail(params)` to `lib/email-templates.ts`
    - Params: `trusteeName`, `ownerName`, `trusteeHubUrl`
    - Sent to trustee when superadmin acknowledges
    - _Requirements: 2.5_
  - [x] 3.3 Add `legacyCertificateUploadedEmail(params)` to `lib/email-templates.ts`
    - Params: `trusteeName`, `ownerName`, `incidentType`, `dashboardUrl`
    - Sent to operations email when certificate is uploaded
    - _Requirements: 4.5_
  - [x] 3.4 Add `legacyCertificateRejectedEmail(params)` to `lib/email-templates.ts`
    - Params: `trusteeName`, `ownerName`, `trusteeHubUrl`
    - Sent to trustee when certificate is rejected
    - _Requirements: 5.5_
  - [x] 3.5 Add `legacyReleasedEmail(params)` to `lib/email-templates.ts`
    - Params: `nomineeName`, `ownerName`, `nomineeViewUrl`
    - Sent to each nominee when legacy is released
    - _Requirements: 6.5_

- [x] 4. Trustee Hub — Report Incident UI
  - [x] 4.1 Create `components/trustee/report-incident-button.tsx` client component
    - Show "Report an Incident" button only when `protocolStatus === "none"`
    - On click: show confirmation `AlertDialog` explaining the significance of the action
    - On confirm: call `reportIncident` action, show success/error toast
    - After success: refresh to show status indicator
    - _Requirements: 1.1, 1.2, 1.3_
  - [x] 4.2 Create `components/trustee/protocol-status-indicator.tsx` client component
    - Display current `protocol_status` as a styled badge/timeline when status is not `none`
    - Show human-readable labels: `reported` → "Report Submitted", `acknowledged` → "Acknowledged by Admin", etc.
    - _Requirements: 1.7_
  - [x] 4.3 Create `components/trustee/confirm-incident-form.tsx` client component
    - Show only when `protocolStatus === "acknowledged"`
    - Incident type selector: "Death" | "Hospitalised / Incapacitated"
    - On submit: call `confirmIncident` action
    - On success: immediately show certificate upload section (no page reload required)
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  - [x] 4.4 Create `components/trustee/certificate-upload-form.tsx` client component
    - Show when `protocolStatus === "confirmed"` or `"certificate_uploaded"`
    - File input accepting pdf/jpg/jpeg/png, max 10 MB with client-side validation
    - On submit: call `uploadCertificate` action
    - Show current uploaded file name if already uploaded
    - _Requirements: 4.1, 4.2, 4.6_
  - [x] 4.5 Update `components/dashboard/trustee-hub-content.tsx` to integrate all new components
    - Import and render `ReportIncidentButton`, `ProtocolStatusIndicator`, `ConfirmIncidentForm`, `CertificateUploadForm`
    - Pass `protocolStatus` and `protocolId` props derived from the trustee hub data
    - _Requirements: 1.1, 1.7, 3.1, 4.1_

- [x] 5. Operations Dashboard — Legacy Protocol section
  - [x] 5.1 Create `app/operations/legacy-protocol/page.tsx` server component
    - Fetch all `legacy_protocols` records with status in `["reported", "certificate_uploaded", "verified"]`
    - Pass data to client component
    - Require admin auth (redirect to `/admin/login` if not authenticated)
    - _Requirements: 2.1, 5.1_
  - [x] 5.2 Create `components/operations/legacy-protocol-table.tsx` client component
    - Table columns: Owner name, Trustee name, Status badge, Reported at, Actions
    - For `reported` status: show "Acknowledge" button
    - For `certificate_uploaded` status: show certificate link/preview, "Verify Certificate" and "Reject Certificate" buttons
    - For `verified` status: show "Release Legacy" button
    - Each action calls the corresponding server action and refreshes
    - _Requirements: 2.2, 2.3, 5.2, 5.3, 5.4, 6.1, 6.2_
  - [x] 5.3 Add "Legacy Protocol" navigation link to the operations sidebar/nav
    - Link to `/operations/legacy-protocol`
    - Show a badge with count of pending items (reported + certificate_uploaded)
    - _Requirements: 2.1_

- [x] 6. Nominee view — released legacy access
  - [x] 6.1 Update `app/nominee-view/page.tsx` to check owner's `protocol_status`
    - If `protocol_status === "released"`, show all legacy data categories the nominee has access to
    - If not released, show existing behaviour (no change)
    - _Requirements: 6.7_

- [x] 7. Restart PocketBase to apply migrations
  - Stop and restart PocketBase so the new `legacy_protocols` collection and `users.protocol_status` field migrations are applied
  - Verify collections exist via PocketBase admin dashboard at `http://127.0.0.1:8090/_/`

## Notes

- All server actions must use `getAuthenticatedPocketBase()` with admin credentials for cross-collection writes
- Email sending is always fire-and-forget with `console.error` logging — never block the main action on email failure
- Protocol_Status transitions are strictly sequential — each action checks the current status before updating
- The `released` status is terminal — no further status changes are permitted once set
- Operations email address: use `process.env.OPERATIONS_EMAIL ?? process.env.SMTP_FROM` as the recipient for admin alerts
