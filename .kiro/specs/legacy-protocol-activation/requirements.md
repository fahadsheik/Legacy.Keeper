# Requirements Document

## Introduction

The Legacy Protocol Activation feature enables a structured, multi-step workflow for handling the death or incapacitation of a Legacy Keeper user. A trustee initiates the process by reporting an incident from the Trustee Hub. The superadmin (operations team) reviews and acknowledges the report. The trustee then confirms the incident type and uploads a supporting certificate. The superadmin verifies the certificate. Upon successful verification, the user's legacy data is released to their nominated beneficiaries.

This feature spans three actor roles — Trustee, Superadmin, and Nominee — and integrates with the existing PocketBase collections for trustees, nominees, notifications, and all legacy data categories.

---

## Glossary

- **System**: The Legacy Keeper web application (Next.js + PocketBase).
- **Owner**: The Legacy Keeper user who has stored their financial and personal legacy data and assigned trustees and nominees.
- **Trustee**: A person designated by the Owner to manage and initiate the legacy release process on the Owner's behalf.
- **Superadmin**: The operations team member with administrative access who reviews and verifies incident reports.
- **Nominee**: A person designated by the Owner to receive access to the Owner's legacy data after the protocol is activated.
- **Incident_Report**: A record created by a Trustee asserting that the Owner has passed away or is incapacitated.
- **Incident_Type**: The classification of the incident — either `death` or `incapacitated`.
- **Supporting_Certificate**: A file uploaded by the Trustee to substantiate the incident — either a death certificate or a medical certificate.
- **Protocol_Status**: The current state of the legacy activation workflow for a given Owner. One of: `none`, `reported`, `acknowledged`, `confirmed`, `certificate_uploaded`, `verified`, `released`.
- **Legacy_Release**: The act of granting all of the Owner's Nominees access to the Owner's stored legacy data across all permitted categories.
- **Mailer**: The Nodemailer-based SMTP service configured with Brevo credentials used to send email notifications.
- **Trustee_Hub**: The dedicated page at `/trustee-hub` where a Trustee manages their responsibilities.
- **Operations_Dashboard**: The superadmin interface at `/operations` where the Superadmin reviews and acts on incident reports.

---

## Requirements

### Requirement 1: Report an Incident

**User Story:** As a Trustee, I want to report that the Owner has passed away or is incapacitated, so that the legacy release process can be initiated.

#### Acceptance Criteria

1. THE System SHALL display a "Report an Incident" button in the Trustee Hub for any Trustee whose associated Owner has a Protocol_Status of `none`.
2. WHEN a Trustee clicks "Report an Incident", THE System SHALL display a confirmation dialog explaining the significance of the action before submission.
3. WHEN a Trustee confirms the report submission, THE System SHALL create an Incident_Report record and set the Owner's Protocol_Status to `reported`.
4. WHEN an Incident_Report is created, THE System SHALL create a notification for the Superadmin with the Trustee's name, the Owner's name, and a timestamp.
5. WHEN an Incident_Report is created, THE Mailer SHALL send an email alert to the configured operations email address containing the Trustee's name, the Owner's name, and a link to the Operations Dashboard.
6. IF the Mailer fails to send the alert email, THEN THE System SHALL log the error and still persist the Incident_Report successfully.
7. WHILE the Owner's Protocol_Status is `reported` or later, THE System SHALL display a status indicator in the Trustee Hub showing the current Protocol_Status.

---

### Requirement 2: Superadmin Acknowledgement

**User Story:** As a Superadmin, I want to review and acknowledge an incident report, so that I can confirm the report has been received and the process can continue.

#### Acceptance Criteria

1. THE System SHALL display all pending Incident_Reports (Protocol_Status = `reported`) in the Operations Dashboard under a dedicated "Legacy Protocol" section.
2. WHEN the Superadmin views an Incident_Report, THE System SHALL display the Trustee's name, the Owner's name, the report timestamp, and the current Protocol_Status.
3. WHEN the Superadmin clicks "Acknowledge" on an Incident_Report, THE System SHALL update the Owner's Protocol_Status to `acknowledged`.
4. WHEN the Protocol_Status is updated to `acknowledged`, THE System SHALL create a notification for the Trustee informing them that the report has been acknowledged and they may proceed.
5. WHEN the Protocol_Status is updated to `acknowledged`, THE Mailer SHALL send an email to the Trustee's email address notifying them to proceed with confirming the incident type.
6. IF the Mailer fails to send the acknowledgement email, THEN THE System SHALL log the error and still persist the status update successfully.

---

### Requirement 3: Trustee Incident Confirmation

**User Story:** As a Trustee, I want to confirm the type of incident and provide details, so that the correct verification process can be followed.

#### Acceptance Criteria

1. WHILE the Owner's Protocol_Status is `acknowledged`, THE System SHALL display an "Confirm Incident" action in the Trustee Hub.
2. WHEN a Trustee selects "Confirm Incident", THE System SHALL present a form with a required Incident_Type selector offering exactly two options: `Death` and `Hospitalised / Incapacitated`.
3. WHEN the Trustee submits the confirmation form, THE System SHALL store the selected Incident_Type on the Incident_Report and update the Owner's Protocol_Status to `confirmed`.
4. WHEN the Protocol_Status is updated to `confirmed`, THE System SHALL immediately prompt the Trustee to upload a Supporting_Certificate without requiring a separate navigation step.

---

### Requirement 4: Certificate Upload

**User Story:** As a Trustee, I want to upload a supporting certificate, so that the Superadmin can verify the legitimacy of the incident.

#### Acceptance Criteria

1. WHILE the Owner's Protocol_Status is `confirmed` or `certificate_uploaded`, THE System SHALL display a certificate upload section in the Trustee Hub.
2. THE System SHALL accept file uploads in PDF, JPG, JPEG, and PNG formats only, with a maximum file size of 10 MB.
3. WHEN a Trustee uploads a Supporting_Certificate, THE System SHALL store the file in PocketBase file storage and update the Owner's Protocol_Status to `certificate_uploaded`.
4. WHEN the Protocol_Status is updated to `certificate_uploaded`, THE System SHALL create a notification for the Superadmin indicating that a certificate is ready for review, including the Incident_Type and the Owner's name.
5. WHEN the Protocol_Status is updated to `certificate_uploaded`, THE Mailer SHALL send an email to the configured operations email address with the Trustee's name, the Owner's name, the Incident_Type, and a link to the Operations Dashboard.
6. IF a Trustee attempts to upload a file that exceeds 10 MB or is not an accepted format, THEN THE System SHALL display a validation error and prevent the upload.
7. IF the Mailer fails to send the certificate notification email, THEN THE System SHALL log the error and still persist the certificate upload successfully.

---

### Requirement 5: Superadmin Certificate Verification

**User Story:** As a Superadmin, I want to review and verify the uploaded certificate, so that I can confirm the incident is legitimate before releasing the legacy data.

#### Acceptance Criteria

1. THE System SHALL display all Incident_Reports with Protocol_Status = `certificate_uploaded` in the Operations Dashboard under the "Legacy Protocol" section.
2. WHEN the Superadmin views an Incident_Report with a certificate, THE System SHALL display a link or preview of the uploaded Supporting_Certificate alongside the Incident_Type, Trustee name, and Owner name.
3. WHEN the Superadmin clicks "Verify Certificate", THE System SHALL update the Owner's Protocol_Status to `verified`.
4. WHEN the Superadmin clicks "Reject Certificate", THE System SHALL update the Owner's Protocol_Status back to `confirmed` and create a notification for the Trustee requesting a new certificate upload.
5. WHEN a certificate is rejected, THE Mailer SHALL send an email to the Trustee notifying them that the certificate was rejected and they must re-upload.
6. IF the Mailer fails to send the rejection email, THEN THE System SHALL log the error and still persist the status update successfully.

---

### Requirement 6: Legacy Release

**User Story:** As a Superadmin, I want to release the Owner's legacy data to their nominees after certificate verification, so that the beneficiaries can access the information they are entitled to.

#### Acceptance Criteria

1. WHEN the Owner's Protocol_Status is `verified`, THE System SHALL display a "Release Legacy" button in the Operations Dashboard for that Incident_Report.
2. WHEN the Superadmin clicks "Release Legacy", THE System SHALL update the Owner's Protocol_Status to `released`.
3. WHEN the Protocol_Status is updated to `released`, THE System SHALL grant all of the Owner's Nominees read access to the Owner's legacy data across all categories they are permitted to access.
4. WHEN the Protocol_Status is updated to `released`, THE System SHALL create a notification for each Nominee informing them that the legacy data is now accessible.
5. WHEN the Protocol_Status is updated to `released`, THE Mailer SHALL send an email to each Nominee's email address notifying them that the legacy data is available and providing a link to the nominee view.
6. IF the Mailer fails to send any Nominee notification email, THEN THE System SHALL log the error per Nominee and continue notifying remaining Nominees.
7. WHILE the Owner's Protocol_Status is `released`, THE System SHALL allow Nominees to access the Owner's legacy data through the existing nominee view without requiring any additional approval steps.

---

### Requirement 7: Access Control and Security

**User Story:** As a system architect, I want the legacy protocol to enforce strict access controls at every step, so that the process cannot be bypassed or manipulated.

#### Acceptance Criteria

1. THE System SHALL only allow a Trustee to submit an Incident_Report for an Owner to whom they are linked via an accepted trustee record.
2. THE System SHALL only allow a Superadmin with an active `admin_user_roles` record to perform acknowledgement, verification, and release actions.
3. THE System SHALL reject any server-side request to advance the Protocol_Status out of sequence (e.g., skipping from `reported` directly to `verified`).
4. WHILE the Owner's Protocol_Status is `released`, THE System SHALL prevent any further modifications to the Protocol_Status.
5. THE System SHALL store all Protocol_Status transitions with a timestamp and the actor's user ID in the Incident_Report record for audit purposes.

---

### Requirement 8: PocketBase Schema

**User Story:** As a developer, I want the necessary PocketBase collections and fields to support the legacy protocol workflow, so that all state and files are persisted correctly.

#### Acceptance Criteria

1. THE System SHALL create a `legacy_protocols` PocketBase collection with the following fields: `owner_id` (relation → users), `trustee_id` (relation → trustees), `protocol_status` (text, default `reported`), `incident_type` (text: `death` | `incapacitated`, nullable), `certificate_file` (file, nullable), `reported_at` (date), `acknowledged_at` (date, nullable), `confirmed_at` (date, nullable), `certificate_uploaded_at` (date, nullable), `verified_at` (date, nullable), `released_at` (date, nullable), `acknowledged_by` (text, nullable), `verified_by` (text, nullable), `released_by` (text, nullable).
2. THE System SHALL add a `protocol_status` field (text, default `none`) to the `users` collection to reflect the Owner's current protocol state.
3. THE System SHALL update the TypeScript types in `lib/pocketbase/types.ts` to include the `LegacyProtocol` type and the updated `User` type.
4. THE System SHALL ensure that the `certificate_file` field in `legacy_protocols` is stored in a dedicated PocketBase storage bucket with access restricted to authenticated admins and the associated Trustee.
