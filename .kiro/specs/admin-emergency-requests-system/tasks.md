# Implementation Plan: Admin Emergency Requests System

## Overview

This implementation plan breaks down the Admin Emergency Requests System into discrete, actionable coding tasks. The system enables users to submit emergency access requests and provides administrators with tools to verify, communicate, and approve/reject these requests with time-limited access grants.

The implementation follows this sequence:
1. Database schema and migrations
2. Core API endpoints (submit, fetch, verify, communicate, approve)
3. Document storage setup
4. User-facing submission form
5. Admin dashboard integration
6. Notification system
7. Background jobs for SLA monitoring and access expiration
8. Testing and validation

## Tasks

- [x] 1. Create database migration for emergency requests tables
  - [x] 1.1 Create emergency_requests table with all columns and constraints
    - Create table with requester info, account owner info, request details, verification fields, decision fields, SLA tracking, and documents metadata
    - Add CHECK constraints for enums: verification_status, priority, status, request_type, access_level, decision
    - Add foreign keys to users table for account_owner_id, verified_by, decided_by
    - Add generated column for time_remaining_minutes calculation
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  
  - [x] 1.2 Write property test for enum constraints
    - **Property 1: Enum Constraint Validation**
    - **Validates: Requirements 1.2, 1.3, 1.4, 1.5**
  
  - [x] 1.3 Create emergency_communications table
    - Create table with request_id, sent_by, method, subject, message, recipient, sent_at
    - Add CHECK constraint for method enum (email, sms, phone)
    - Add foreign key to emergency_requests with CASCADE delete
    - Add foreign key to users for sent_by
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [x] 1.4 Create emergency_access_grants table
    - Create table with request_id, granted_by, access_level, granted_at, expires_at, revoked_at, revoked_by, revoked_reason
    - Add CHECK constraint for access_level enum (full, limited, view)
    - Add foreign keys to emergency_requests and users
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [x] 1.5 Write property test for referential integrity
    - **Property 2: Referential Integrity**
    - **Validates: Requirements 2.3, 2.4, 3.3, 3.4**
  
  - [x] 1.6 Create indexes for query performance
    - Add indexes on emergency_requests: verification_status, priority, status, submitted_at, account_owner_id
    - Add index on emergency_communications: request_id
    - Add indexes on emergency_access_grants: request_id, expires_at
    - _Requirements: 1.6, 2.5, 3.5_
  
  - [x] 1.7 Enable Row Level Security and create policies
    - Enable RLS on all three tables
    - Create admin access policies for emergency_requests (read/update for admins with emergency permissions)
    - Create admin access policies for emergency_communications (read/insert for admins)
    - Create admin access policies for emergency_access_grants (read/manage for admins)
    - Create service role full access policies for all tables
    - _Requirements: 1.7, 1.8, 1.9, 2.6, 2.7, 3.6, 3.7_
  
  - [x] 1.8 Create admin_audit_logs table if not exists
    - Create table with admin_id, action, resource_type, resource_id, details JSONB, ip_address, user_agent, created_at
    - Add foreign key to users for admin_id
    - Add indexes on admin_id, resource_type, created_at
    - Enable RLS with read-only policy for admins and insert-only policy for service role
    - _Requirements: 14.6_

- [x] 2. Create emergency-documents storage bucket
  - [x] 2.1 Set up Supabase storage bucket configuration
    - Create bucket named "emergency-documents" with public=false
    - Set file size limit to 10MB (10485760 bytes)
    - Configure allowed MIME types: application/pdf, image/jpeg, image/jpg, image/png
    - _Requirements: 12.1, 12.2, 12.3, 12.4_
  
  - [x] 2.2 Create storage bucket policies
    - Create policy allowing service role to upload documents
    - Create policy allowing admins with emergency permissions to download documents
    - _Requirements: 12.4_
  
  - [x] 2.3 Write property test for file type and size validation
    - **Property 14: File Type and Size Validation**
    - **Validates: Requirements 12.2, 12.3**

- [x] 3. Implement user emergency request submission API
  - [x] 3.1 Create POST /api/emergency/submit endpoint
    - Create route handler at app/api/emergency/submit/route.ts
    - Implement request body validation (requester_name, requester_email, requester_phone, account_owner_name, account_owner_email, request_type, reason, relationship)
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [x] 3.2 Write property test for form validation rejection
    - **Property 10: Form Validation Rejection**
    - **Validates: Requirements 5.3, 5.4**
  
  - [x] 3.3 Implement priority calculation logic
    - Create function to calculate priority based on request_type
    - Death Certificate and Accident → Urgent
    - Medical Emergency → High
    - Others → Normal
    - _Requirements: 5.6_
  
  - [x] 3.4 Write property test for priority calculation
    - **Property 11: Request Creation with Correct Defaults**
    - **Validates: Requirements 5.5, 5.6**
  
  - [x] 3.5 Implement SLA deadline calculation
    - Create function to calculate sla_deadline from submitted_at
    - Urgent: +2 hours, High: +4 hours, Normal: +8 hours
    - _Requirements: 5.7_
  
  - [x] 3.6 Write property test for SLA deadline calculation
    - **Property 12: SLA Deadline Calculation**
    - **Validates: Requirements 5.7**
  
  - [x] 3.7 Implement document upload handling
    - Accept file uploads in request
    - Validate file types and sizes
    - Upload to emergency-documents bucket with path structure: {request_id}/{filename}
    - Store metadata in documents_metadata JSONB array
    - _Requirements: 5.8, 12.4, 12.5, 12.6_
  
  - [x] 3.8 Write property test for document upload and metadata
    - **Property 13: Document Upload and Metadata Storage**
    - **Validates: Requirements 12.4, 12.5, 12.6**
  
  - [x] 3.9 Create emergency_request database record
    - Insert record with status "Pending", verification_status "Pending"
    - Set calculated priority and sla_deadline
    - Store documents_metadata and documents_provided count
    - _Requirements: 5.5, 5.9_
  
  - [x] 3.10 Implement admin notification on submission
    - Query admin_user_roles to find active admins with emergency permissions
    - Create internal notification for each admin with type "emergency_request_submitted"
    - Set notification priority to match request priority
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [x] 3.11 Write property test for admin notification creation
    - **Property 16: Admin Notification Creation**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4**
  
  - [x] 3.12 Send operations team email notification
    - Use sendMail function from lib/mailer.ts
    - Include requester_name, account_owner_name, request_type, priority, submitted_at, and dashboard link
    - _Requirements: 6.6, 6.7_
  
  - [x] 3.13 Write property test for operations team email
    - **Property 17: Operations Team Email Notification**
    - **Validates: Requirements 6.6, 6.7**
  
  - [x] 3.14 Return success response with request ID
    - Return JSON with success: true, requestId, and confirmation message
    - Handle errors and return appropriate error responses
    - _Requirements: 5.9, 5.10_

- [x] 4. Checkpoint - Test emergency request submission
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement admin fetch emergency requests API
  - [x] 5.1 Create GET /api/admin/emergency/requests endpoint
    - Create route handler at app/api/admin/emergency/requests/route.ts
    - Implement authentication check (return 401 if not authenticated)
    - Implement authorization check (return 403 if not admin with emergency permissions)
    - _Requirements: 4.1, 4.2, 4.3_
  
  - [x] 5.2 Fetch and order emergency requests
    - Query emergency_requests table
    - Order by time_remaining_minutes ASC (most urgent first)
    - Support optional query parameters for filtering: status, priority, verification_status
    - _Requirements: 4.4_
  
  - [x] 5.3 Write property test for request ordering by SLA
    - **Property 8: Request Ordering by SLA**
    - **Validates: Requirements 4.4**
  
  - [x] 5.4 Calculate time_remaining for each request
    - Use generated column time_remaining_minutes from database
    - Return formatted response with all request fields
    - _Requirements: 4.5_
  
  - [x] 5.5 Write property test for time remaining calculation
    - **Property 9: Time Remaining Calculation**
    - **Validates: Requirements 4.5, 13.1**
  
  - [x] 5.6 Handle errors and return appropriate responses
    - Return 500 on database errors
    - Return 200 with requests array on success
    - _Requirements: 4.6, 4.7_

- [x] 6. Implement admin verification API
  - [x] 6.1 Create POST /api/admin/emergency/verify endpoint
    - Create route handler at app/api/admin/emergency/verify/route.ts
    - Implement authentication and authorization checks
    - Parse request body: requestId, checks, notes, status
    - _Requirements: 9.1_
  
  - [x] 6.2 Update emergency_requests verification fields
    - Update verification_status, verification_checks, verification_notes
    - Set verified_by to current admin user ID
    - Set verified_at to current timestamp
    - _Requirements: 9.2_
  
  - [x] 6.3 Create audit log entry
    - Insert record in admin_audit_logs with action "emergency_verification"
    - Include admin_id, resource_type "emergency_request", resource_id, and details
    - _Requirements: 9.3, 14.1_
  
  - [x] 6.4 Write property test for verification update completeness
    - **Property 5: Verification Update Completeness**
    - **Validates: Requirements 9.1, 9.2, 9.3**
  
  - [x] 6.5 Return updated record and handle errors
    - Return 200 with updated emergency_request on success
    - Return 500 on database errors
    - _Requirements: 9.4, 9.5_

- [-] 7. Implement admin communication API
  - [x] 7.1 Create POST /api/admin/emergency/communicate endpoint
    - Create route handler at app/api/admin/emergency/communicate/route.ts
    - Implement authentication and authorization checks
    - Parse request body: requestId, method, subject, message, recipient
    - _Requirements: 7.1, 8.1_
  
  - [x] 7.2 Implement email sending
    - Use sendMail function from lib/mailer.ts
    - Send email to requester_email with admin-provided subject and message
    - Use Legacy Keeper email template
    - _Requirements: 7.2, 7.3, 7.4, 7.5, 7.7_
  
  - [-] 7.3 Write property test for email communication round trip
    - **Property 3: Email Communication Round Trip**
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.5**
  
  - [x] 7.4 Implement SMS sending
    - Integrate with SMS service provider (Twilio recommended)
    - Truncate messages longer than 160 characters to 157 + "..."
    - Send SMS to requester_phone
    - _Requirements: 8.1, 8.2, 8.3_
  
  - [ ] 7.5 Write property test for SMS message truncation
    - **Property 4: SMS Message Truncation**
    - **Validates: Requirements 8.3**
  
  - [x] 7.6 Log communication in database
    - Insert record in emergency_communications table
    - Include request_id, sent_by, method, subject, message, recipient, sent_at
    - _Requirements: 7.5_
  
  - [x] 7.7 Create audit log entry
    - Insert record in admin_audit_logs with action "emergency_communication"
    - _Requirements: 14.2_
  
  - [x] 7.8 Handle errors and return responses
    - Return 500 if email/SMS sending fails
    - Return 200 with communication record on success
    - Return error message if SMS service not configured
    - _Requirements: 7.6, 8.5, 8.6_

- [x] 8. Implement admin approval/rejection API
  - [x] 8.1 Create POST /api/admin/emergency/approve endpoint
    - Create route handler at app/api/admin/emergency/approve/route.ts
    - Implement authentication and authorization checks
    - Parse request body: requestId, decision, accessDuration, accessLevel, reason, requiresSecondApproval
    - _Requirements: 10.1_
  
  - [x] 8.2 Update emergency_requests with decision
    - Update decision, status, access_duration_hours, access_level, decision_reason, requires_second_approval
    - Set decided_by to current admin user ID
    - Set decided_at to current timestamp
    - _Requirements: 10.1_
  
  - [x] 8.3 Implement approval workflow logic
    - If decision is "approve" and requiresSecondApproval is false: set status to "Approved" and create access grant
    - If decision is "approve" and requiresSecondApproval is true: set status to "Pending Second Approval", do not create access grant
    - If decision is "reject": set status to "Rejected", do not create access grant
    - _Requirements: 10.2, 10.3, 10.4_
  
  - [x] 8.4 Write property test for approval workflow state transitions
    - **Property 6: Approval Workflow State Transitions**
    - **Validates: Requirements 10.1, 10.2, 10.3, 10.4**
  
  - [x] 8.5 Create emergency_access_grants record on approval
    - Insert record with request_id, granted_by, access_level, granted_at
    - Calculate expires_at from granted_at + access_duration_hours
    - Only create if decision is "approve" and requiresSecondApproval is false
    - _Requirements: 10.2_
  
  - [x] 8.6 Send email notification to requester
    - Use sendMail function to notify requester of decision
    - Include decision outcome, access level and duration (if approved), or reason (if rejected)
    - _Requirements: 10.5_
  
  - [x] 8.7 Write property test for requester decision notification
    - **Property 18: Requester Decision Notification**
    - **Validates: Requirements 10.5**
  
  - [x] 8.8 Create audit log entry
    - Insert record in admin_audit_logs with action "emergency_approve" or "emergency_reject"
    - _Requirements: 10.6, 14.3_
  
  - [x] 8.9 Handle errors and return responses
    - Return 200 with updated emergency_request on success
    - Return 500 on database errors
    - _Requirements: 10.7, 10.8_

- [x] 9. Checkpoint - Test admin API endpoints
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Create user-facing emergency request submission form
  - [x] 10.1 Create emergency request page
    - Create page at app/emergency/request/page.tsx
    - Set up page layout and metadata
    - _Requirements: 5.1_
  
  - [x] 10.2 Create EmergencyRequestForm component
    - Create component at components/emergency/emergency-request-form.tsx
    - Set up form state management with react-hook-form
    - Add form fields: requester_name, requester_email, requester_phone, requester_relationship, account_owner_name, account_owner_email, request_type, reason
    - _Requirements: 5.2_
  
  - [x] 10.3 Implement form validation
    - Validate all required fields (all except phone)
    - Validate email format for requester_email and account_owner_email
    - Validate phone format if provided
    - Display validation errors inline
    - _Requirements: 5.3, 5.4_
  
  - [x] 10.4 Implement document upload interface
    - Add file input for multiple document uploads
    - Display file preview with name, size, and remove button
    - Validate file types (PDF, JPG, JPEG, PNG) and size (max 10MB per file)
    - Require at least one document
    - _Requirements: 12.1, 12.2, 12.3, 12.9_
  
  - [x] 10.5 Implement form submission
    - Create FormData with all form fields and files
    - POST to /api/emergency/submit
    - Show loading state during submission
    - Display success message with request ID on success
    - Display error message on failure
    - _Requirements: 5.3, 5.4, 5.9, 5.10_
  
  - [x] 10.6 Write unit tests for form component
    - Test form validation display
    - Test file upload validation
    - Test submission success and error states

- [x] 11. Integrate admin dashboard with real data
  - [x] 11.1 Update EmergencyRequestsClient component
    - Locate existing component at app/admin/dashboard/emergency/page.tsx or components/admin/emergency-requests-client.tsx
    - Replace mock data with API call to GET /api/admin/emergency/requests
    - _Requirements: 11.1, 11.2_
  
  - [x] 11.2 Implement data fetching with loading and error states
    - Add loading state while fetching data
    - Add error state with error message display
    - Fetch data on component mount
    - _Requirements: 11.3, 11.4_
  
  - [x] 11.3 Implement data refresh after actions
    - Refresh data after verification action
    - Refresh data after communication action
    - Refresh data after approval/rejection action
    - _Requirements: 11.5_
  
  - [x] 11.4 Implement document download with signed URLs
    - When admin clicks to view documents, generate signed URLs
    - Call Supabase storage createSignedUrl with 1 hour expiration
    - Open documents in new tab or download
    - _Requirements: 12.7, 12.8_
  
  - [x] 11.5 Write property test for signed URL generation
    - **Property 15: Signed URL Generation**
    - **Validates: Requirements 12.7, 12.8**
  
  - [x] 11.6 Verify all existing UI functionality works
    - Test sorting and filtering
    - Test countdown timers
    - Test modal interactions (verify, communicate, approve/reject)
    - _Requirements: 11.6_

- [x] 12. Implement SLA monitoring and alerts
  - [x] 12.1 Create SLA status classification logic
    - Add function to classify requests as "SLA Critical" when time_remaining_minutes < 15
    - Add function to classify requests as "SLA Breached" when time_remaining_minutes < 0
    - _Requirements: 13.2, 13.3_
  
  - [x] 12.2 Write property test for SLA status classification
    - **Property 19: SLA Status Classification**
    - **Validates: Requirements 13.2, 13.3**
  
  - [x] 12.3 Update frontend to display SLA status
    - Display red border and pulsing clock icon for SLA Critical requests
    - Display SLA Breached requests at top of list regardless of sort order
    - _Requirements: 13.4, 13.5_
  
  - [x] 12.4 Write property test for SLA breached priority sorting
    - **Property 20: SLA Breached Requests Priority Sorting**
    - **Validates: Requirements 13.5**
  
  - [x] 12.5 Implement SLA critical escalation notifications
    - Create function to check for requests becoming SLA Critical
    - Query admin_user_roles to find senior admins
    - Send escalation notification to senior admins
    - _Requirements: 13.6_
  
  - [x] 12.6 Write property test for SLA critical escalation
    - **Property 21: SLA Critical Escalation**
    - **Validates: Requirements 13.6**
  
  - [x] 12.7 Add SLA breach count to admin dashboard statistics
    - Calculate count of SLA breached requests
    - Display in dashboard stats section
    - _Requirements: 13.7_

- [x] 13. Implement access grant expiration background job
  - [x] 13.1 Create scheduled job for access expiration
    - Create API route at app/api/cron/expire-emergency-access/route.ts
    - Set up to run every 5 minutes (via cron or scheduled task)
    - _Requirements: 15.1_
  
  - [x] 13.2 Implement expiration check logic
    - Query emergency_access_grants where current_time > expires_at and revoked_at is null
    - For each expired grant, mark as expired
    - Update associated emergency_request status to "Access Expired"
    - _Requirements: 15.2, 15.3_
  
  - [x] 13.3 Write property test for access grant expiration
    - **Property 22: Access Grant Expiration**
    - **Validates: Requirements 15.2, 15.3, 15.4**
  
  - [x] 13.4 Send expiration notification to requester
    - Use sendMail to notify requester that access has expired
    - _Requirements: 15.4_
  
  - [x] 13.5 Create audit log entry for expiration
    - Insert record in admin_audit_logs with action "emergency_access_revoked"
    - _Requirements: 14.5_
  
  - [x] 13.6 Implement manual access revocation
    - Add endpoint POST /api/admin/emergency/revoke-access
    - Accept requestId, reason
    - Set revoked_at, revoked_by, revoked_reason on access grant
    - Create audit log entry
    - _Requirements: 15.5, 15.6_
  
  - [x] 13.7 Write property test for manual access revocation
    - **Property 23: Manual Access Revocation**
    - **Validates: Requirements 15.5, 15.6**
  
  - [x] 13.8 Implement session termination on revocation
    - Terminate any active sessions for revoked access
    - _Requirements: 15.7_

- [x] 14. Implement comprehensive audit logging
  - [x] 14.1 Add audit logging helper function
    - Create utility function at lib/audit-log.ts
    - Accept admin_id, action, resource_type, resource_id, details, ip_address, user_agent
    - Insert record in admin_audit_logs table
    - _Requirements: 14.6_
  
  - [x] 14.2 Verify audit logging in all admin actions
    - Confirm verification action logs with action "emergency_verification"
    - Confirm communication action logs with action "emergency_communication"
    - Confirm approval action logs with action "emergency_approve"
    - Confirm rejection action logs with action "emergency_reject"
    - Confirm access grant creation logs with action "emergency_access_granted"
    - Confirm access revocation logs with action "emergency_access_revoked"
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_
  
  - [x] 14.3 Write property test for audit log completeness
    - **Property 7: Audit Log Completeness**
    - **Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.5, 14.6**
  
  - [x] 14.4 Verify audit log retention policy
    - Confirm audit logs are retained for minimum 7 years
    - Document retention policy in database comments or configuration
    - _Requirements: 14.7_

- [x] 15. Final checkpoint - End-to-end testing
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional property-based tests and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property tests validate universal correctness properties across all inputs
- Unit tests validate specific examples, edge cases, and error conditions
- The implementation uses TypeScript with Next.js 15, Supabase, and Vitest with fast-check for testing
- All API endpoints follow the existing project patterns for authentication and authorization
- The frontend integrates with existing admin dashboard UI components
- Background jobs can be implemented as API routes called by cron or scheduled tasks
