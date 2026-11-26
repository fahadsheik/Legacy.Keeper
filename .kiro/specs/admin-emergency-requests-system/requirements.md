# Requirements Document

## Introduction

This document specifies the requirements for completing the Admin Emergency Requests System. The system enables users or nominees to submit emergency access requests (for death or accident situations) and allows administrators to review, verify, communicate with requesters, and approve or reject these requests. The UI and modals are already implemented; this spec covers the backend database schema, API endpoints, notification system, and user-facing submission form.

## Glossary

- **Emergency_Request**: A request submitted by a user or nominee to gain emergency access to a deceased or incapacitated account owner's data
- **Admin**: An administrator with permissions to review and process emergency requests
- **Requester**: The person submitting an emergency access request (may be a nominee, family member, or legal representative)
- **Account_Owner**: The user whose account is the subject of the emergency request
- **Verification_Status**: The current state of identity and document verification (Pending, In Review, Verified, Rejected)
- **SLA**: Service Level Agreement - the time limit within which a request must be processed
- **Emergency_Communication**: A message sent from an admin to a requester via email or SMS
- **Emergency_Access_Grant**: A time-limited access permission granted to a requester after approval
- **Admin_Notification**: An internal notification sent to administrators when a new emergency request is submitted

## Requirements

### Requirement 1: Database Schema for Emergency Requests

**User Story:** As a system, I want to store emergency request data in a structured database, so that admins can review and process requests reliably.

#### Acceptance Criteria

1. THE System SHALL create an emergency_requests table with columns: id, requester_name, requester_email, requester_phone, account_owner_id, account_owner_name, request_type, verification_status, priority, status, submitted_at, sla_deadline, time_remaining_minutes, documents_provided, notes, verification_checks, verification_notes, verified_by, verified_at, decision, access_duration_hours, access_level, decision_reason, requires_second_approval, decided_by, decided_at, created_at, updated_at
2. THE System SHALL set verification_status to one of: Pending, In Review, Verified, Rejected
3. THE System SHALL set priority to one of: Urgent, High, Normal
4. THE System SHALL set status to one of: Pending, In Review, Verified, Approved, Rejected, Pending Second Approval
5. THE System SHALL set request_type to one of: Death Certificate, Medical Emergency, Legal Authorization, Accident, Other
6. THE System SHALL create indexes on verification_status, priority, status, submitted_at, and account_owner_id for query performance
7. THE System SHALL enable Row Level Security on the emergency_requests table
8. THE System SHALL create a policy allowing admins with emergency access permissions to read and update emergency_requests
9. THE System SHALL create a policy allowing service role full access to emergency_requests

### Requirement 2: Database Schema for Emergency Communications

**User Story:** As an admin, I want to log all communications with requesters, so that there is an audit trail of interactions.

#### Acceptance Criteria

1. THE System SHALL create an emergency_communications table with columns: id, request_id, sent_by, method, subject, message, recipient, sent_at, created_at
2. THE System SHALL set method to one of: email, sms, phone
3. THE System SHALL create a foreign key from request_id to emergency_requests(id) with CASCADE delete
4. THE System SHALL create a foreign key from sent_by to users(id)
5. THE System SHALL create an index on request_id for query performance
6. THE System SHALL enable Row Level Security on the emergency_communications table
7. THE System SHALL create a policy allowing admins to read and insert emergency_communications

### Requirement 3: Database Schema for Emergency Access Grants

**User Story:** As a system, I want to track approved emergency access grants with expiration times, so that access is automatically revoked after the specified duration.

#### Acceptance Criteria

1. THE System SHALL create an emergency_access_grants table with columns: id, request_id, granted_by, access_level, granted_at, expires_at, revoked_at, revoked_by, revoked_reason, created_at, updated_at
2. THE System SHALL set access_level to one of: full, limited, view
3. THE System SHALL create a foreign key from request_id to emergency_requests(id) with CASCADE delete
4. THE System SHALL create a foreign key from granted_by to users(id)
5. THE System SHALL create an index on request_id and expires_at for query performance
6. THE System SHALL enable Row Level Security on the emergency_access_grants table
7. THE System SHALL create a policy allowing admins to read and manage emergency_access_grants

### Requirement 4: Fetch Emergency Requests API Endpoint

**User Story:** As an admin, I want to fetch all emergency requests from the database, so that I can view them in the admin dashboard.

#### Acceptance Criteria

1. WHEN a GET request is made to /api/admin/emergency/requests, THE System SHALL authenticate the user
2. IF the user is not authenticated, THEN THE System SHALL return a 401 Unauthorized response
3. IF the user does not have admin permissions, THEN THE System SHALL return a 403 Forbidden response
4. WHEN the user is authenticated and authorized, THE System SHALL fetch all emergency_requests from the database ordered by time_remaining_minutes ascending
5. THE System SHALL calculate time_remaining_minutes as the difference between sla_deadline and current time
6. THE System SHALL return the emergency requests as JSON with status 200
7. IF a database error occurs, THEN THE System SHALL return a 500 Internal Server Error response

### Requirement 5: User Emergency Request Submission Form

**User Story:** As a user or nominee, I want to submit an emergency access request, so that I can gain access to a deceased or incapacitated person's account.

#### Acceptance Criteria

1. THE System SHALL create a user-facing emergency request submission page at /emergency/request
2. THE Form SHALL collect: requester_name, requester_email, requester_phone, account_owner_name, account_owner_email, request_type, relationship, reason, and document uploads
3. WHEN the form is submitted, THE System SHALL validate all required fields are present
4. IF validation fails, THEN THE System SHALL display error messages to the user
5. WHEN validation passes, THE System SHALL create a new emergency_request record with status "Pending" and verification_status "Pending"
6. THE System SHALL calculate priority based on request_type: Death Certificate and Accident are Urgent, Medical Emergency is High, others are Normal
7. THE System SHALL set sla_deadline to 2 hours from submission time for Urgent, 4 hours for High, 8 hours for Normal
8. THE System SHALL upload provided documents to storage and link them to the request
9. THE System SHALL return a success response with the request ID
10. IF database insertion fails, THEN THE System SHALL return an error response

### Requirement 6: Admin Notification on New Emergency Request

**User Story:** As an admin, I want to be notified immediately when a new emergency request is submitted, so that I can respond within the SLA timeframe.

#### Acceptance Criteria

1. WHEN a new emergency_request is created, THE System SHALL query admin_user_roles to find all active admins with emergency access permissions
2. FOR ALL active admins with emergency permissions, THE System SHALL create an internal notification record
3. THE Notification SHALL include: type "emergency_request_submitted", title "New Emergency Access Request", message with requester name and request type, link to the emergency request page, priority matching the request priority
4. THE System SHALL mark the notification as unread
5. IF notification creation fails for any admin, THEN THE System SHALL log the error but continue processing
6. THE System SHALL send an email notification to the operations team email address
7. THE Email SHALL include: requester name, account owner name, request type, priority, submission time, and a link to the admin dashboard

### Requirement 7: Email Sending for Communications

**User Story:** As an admin, I want to send emails to requesters from the communication modal, so that I can request additional information or provide updates.

#### Acceptance Criteria

1. WHEN an admin sends an email via the communication modal, THE System SHALL call the existing sendMail function from lib/mailer.ts
2. THE System SHALL use the subject and message provided by the admin
3. THE System SHALL send the email to the requester_email address
4. THE System SHALL use the configured SMTP settings from environment variables
5. IF email sending succeeds, THEN THE System SHALL log the communication in emergency_communications table
6. IF email sending fails, THEN THE System SHALL log the error and return a 500 error response to the admin
7. THE System SHALL include the Legacy Keeper branding in the email template

### Requirement 8: SMS Sending for Communications

**User Story:** As an admin, I want to send SMS messages to requesters from the communication modal, so that I can reach them urgently via phone.

#### Acceptance Criteria

1. WHEN an admin sends an SMS via the communication modal, THE System SHALL integrate with an SMS service provider
2. THE System SHALL send the message to the requester_phone number
3. THE System SHALL truncate messages longer than 160 characters with an ellipsis
4. IF SMS sending succeeds, THEN THE System SHALL log the communication in emergency_communications table
5. IF SMS sending fails, THEN THE System SHALL log the error and return a 500 error response to the admin
6. WHERE SMS service is not configured, THE System SHALL return an error message indicating SMS is unavailable

### Requirement 9: Verification Status Update

**User Story:** As an admin, I want the verification endpoint to update the database, so that verification status is persisted.

#### Acceptance Criteria

1. WHEN the /api/admin/emergency/verify endpoint receives a POST request, THE System SHALL update the emergency_requests record matching the requestId
2. THE System SHALL set verification_status, verification_checks, verification_notes, verified_by, and verified_at fields
3. THE System SHALL log the verification action in admin_audit_logs table
4. IF the update succeeds, THEN THE System SHALL return the updated record with status 200
5. IF the update fails, THEN THE System SHALL return a 500 error response

### Requirement 10: Approval Workflow Persistence

**User Story:** As an admin, I want the approval endpoint to persist decisions to the database, so that approved requests grant access and rejected requests are documented.

#### Acceptance Criteria

1. WHEN the /api/admin/emergency/approve endpoint receives a POST request, THE System SHALL update the emergency_requests record with decision, status, access_duration_hours, access_level, decision_reason, requires_second_approval, decided_by, and decided_at
2. WHEN decision is "approve" and requires_second_approval is false, THE System SHALL create an emergency_access_grants record with expires_at calculated from access_duration_hours
3. WHEN decision is "approve" and requires_second_approval is true, THE System SHALL set status to "Pending Second Approval" and not create an access grant
4. WHEN decision is "reject", THE System SHALL set status to "Rejected" and not create an access grant
5. THE System SHALL send an email notification to the requester with the decision outcome
6. THE System SHALL log the approval action in admin_audit_logs table
7. IF the update succeeds, THEN THE System SHALL return the updated record with status 200
8. IF the update fails, THEN THE System SHALL return a 500 error response

### Requirement 11: Frontend Integration with Real Data

**User Story:** As an admin, I want the emergency requests dashboard to display real data from the database, so that I can process actual requests instead of mock data.

#### Acceptance Criteria

1. WHEN the emergency requests page loads, THE System SHALL call the GET /api/admin/emergency/requests endpoint
2. THE System SHALL replace the mock data array with the fetched data
3. THE System SHALL display a loading state while fetching data
4. IF the fetch fails, THEN THE System SHALL display an error message to the admin
5. THE System SHALL refresh the data after an admin performs an action (verify, communicate, approve/reject)
6. THE System SHALL maintain all existing UI functionality: sorting, filtering, countdown timers, and modals

### Requirement 12: Document Upload and Storage

**User Story:** As a requester, I want to upload supporting documents with my emergency request, so that admins can verify my identity and authorization.

#### Acceptance Criteria

1. THE Submission_Form SHALL allow file uploads for: death certificate, government ID, relationship proof, legal authorization, and other documents
2. THE System SHALL accept file types: PDF, JPG, JPEG, PNG
3. THE System SHALL limit individual file size to 10MB
4. WHEN files are uploaded, THE System SHALL store them in a Supabase storage bucket named "emergency-documents"
5. THE System SHALL create a folder structure: emergency-documents/{request_id}/{filename}
6. THE System SHALL store file metadata (name, type, size, upload time, storage path) in a JSONB column documents_metadata in emergency_requests
7. WHEN an admin views a request, THE System SHALL generate signed URLs for document downloads
8. THE System SHALL set signed URL expiration to 1 hour
9. IF upload fails, THEN THE System SHALL return an error to the user

### Requirement 13: SLA Monitoring and Alerts

**User Story:** As a system, I want to monitor SLA deadlines and alert admins when requests are approaching or exceeding their deadline, so that urgent requests are prioritized.

#### Acceptance Criteria

1. THE System SHALL calculate time_remaining_minutes as (sla_deadline - current_time) in minutes
2. WHEN time_remaining_minutes is less than 15, THE System SHALL mark the request as "SLA Critical"
3. WHEN time_remaining_minutes is less than 0, THE System SHALL mark the request as "SLA Breached"
4. THE Frontend SHALL display SLA Critical requests with a red border and pulsing clock icon
5. THE Frontend SHALL display SLA Breached requests at the top of the list regardless of sort order
6. WHERE a request becomes SLA Critical, THE System SHALL send an escalation notification to senior admins
7. THE System SHALL include SLA breach count in the admin dashboard statistics

### Requirement 14: Audit Logging for Emergency Actions

**User Story:** As a compliance officer, I want all emergency access actions to be logged, so that there is a complete audit trail for regulatory purposes.

#### Acceptance Criteria

1. WHEN an admin verifies a request, THE System SHALL log the action in admin_audit_logs with action "emergency_verification"
2. WHEN an admin communicates with a requester, THE System SHALL log the action in admin_audit_logs with action "emergency_communication"
3. WHEN an admin approves or rejects a request, THE System SHALL log the action in admin_audit_logs with action "emergency_approve" or "emergency_reject"
4. WHEN an access grant is created, THE System SHALL log the action in admin_audit_logs with action "emergency_access_granted"
5. WHEN an access grant expires or is revoked, THE System SHALL log the action in admin_audit_logs with action "emergency_access_revoked"
6. THE Audit_Log SHALL include: admin_id, action, resource_type "emergency_request", resource_id, details JSONB, ip_address, user_agent, created_at
7. THE System SHALL retain audit logs for a minimum of 7 years for compliance

### Requirement 15: Access Grant Expiration and Revocation

**User Story:** As a system, I want to automatically revoke emergency access when the grant expires, so that access is time-limited as specified.

#### Acceptance Criteria

1. THE System SHALL create a scheduled job that runs every 5 minutes to check for expired access grants
2. WHEN current_time is greater than expires_at for an access grant, THE System SHALL mark the grant as expired
3. THE System SHALL update the emergency_request status to "Access Expired"
4. THE System SHALL send an email notification to the requester informing them that access has expired
5. WHERE an admin manually revokes access, THE System SHALL set revoked_at, revoked_by, and revoked_reason fields
6. THE System SHALL log the revocation in admin_audit_logs
7. THE System SHALL immediately terminate any active sessions for the revoked access
