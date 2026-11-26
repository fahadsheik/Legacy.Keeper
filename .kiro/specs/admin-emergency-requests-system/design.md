# Design Document: Admin Emergency Requests System

## Overview

The Admin Emergency Requests System enables users, nominees, or family members to submit emergency access requests when an account owner has passed away or is incapacitated. The system provides administrators with a comprehensive workflow to verify identities, communicate with requesters, and approve or reject access requests with time-limited grants.

### Key Components

- **Database Schema**: Three core tables (emergency_requests, emergency_communications, emergency_access_grants) with audit logging
- **User Submission Form**: Public-facing form for submitting emergency requests with document uploads
- **Admin Dashboard**: Existing UI for reviewing, verifying, and processing requests
- **API Endpoints**: RESTful endpoints for CRUD operations and workflow actions
- **Notification System**: Real-time alerts to admins and email notifications to requesters
- **Document Storage**: Secure storage for identity verification documents
- **SLA Monitoring**: Automated tracking of response time requirements

### Technology Stack

- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Email**: Nodemailer with SMTP
- **SMS**: To be integrated (Twilio recommended)
- **Frontend**: Next.js 14 with React Server Components
- **Backend**: Next.js API Routes

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "User Layer"
        A[User/Nominee] -->|Submit Request| B[Emergency Request Form]
        B -->|Upload Documents| C[Supabase Storage]
        B -->|Create Request| D[API: POST /api/emergency/submit]
    end
    
    subgraph "Admin Layer"
        E[Admin Dashboard] -->|Fetch Requests| F[API: GET /api/admin/emergency/requests]
        E -->|Verify| G[API: POST /api/admin/emergency/verify]
        E -->|Communicate| H[API: POST /api/admin/emergency/communicate]
        E -->|Approve/Reject| I[API: POST /api/admin/emergency/approve]
    end
    
    subgraph "Data Layer"
        D --> J[(emergency_requests)]
        F --> J
        G --> J
        I --> J
        H --> K[(emergency_communications)]
        I --> L[(emergency_access_grants)]
        G --> M[(admin_audit_logs)]
        H --> M
        I --> M
    end
    
    subgraph "Notification Layer"
        D -->|Notify Admins| N[Internal Notifications]
        D -->|Email Ops Team| O[Email Service]
        H -->|Send Email/SMS| O
        I -->|Notify Requester| O
    end
    
    subgraph "Background Jobs"
        P[SLA Monitor] -->|Check Deadlines| J
        P -->|Alert Admins| N
        Q[Access Expiration] -->|Check Grants| L
        Q -->|Revoke Access| L
    end
```

### Data Flow

1. **Request Submission**:
   - User fills form → Documents uploaded to storage → Request created in DB → Admins notified
   
2. **Verification**:
   - Admin reviews documents → Performs verification checks → Updates verification status → Logged in audit trail
   
3. **Communication**:
   - Admin composes message → Email/SMS sent → Communication logged → Requester receives notification
   
4. **Approval**:
   - Admin makes decision → Request status updated → Access grant created (if approved) → Requester notified → Audit logged

5. **Access Expiration**:
   - Background job checks grants → Expired grants revoked → Status updated → Requester notified

## Components and Interfaces

### Database Tables

#### emergency_requests

Primary table storing all emergency access requests.

```sql
CREATE TABLE public.emergency_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Requester Information
    requester_name TEXT NOT NULL,
    requester_email TEXT NOT NULL,
    requester_phone TEXT,
    requester_relationship TEXT,
    
    -- Account Owner Information
    account_owner_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    account_owner_name TEXT NOT NULL,
    account_owner_email TEXT,
    
    -- Request Details
    request_type TEXT NOT NULL CHECK (request_type IN ('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other')),
    reason TEXT,
    priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Urgent', 'High', 'Normal')),
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Review', 'Verified', 'Approved', 'Rejected', 'Pending Second Approval', 'Access Expired')),
    
    -- Verification
    verification_status TEXT NOT NULL DEFAULT 'Pending' CHECK (verification_status IN ('Pending', 'In Review', 'Verified', 'Rejected')),
    verification_checks JSONB DEFAULT '{}',
    verification_notes TEXT,
    verified_by UUID REFERENCES public.users(id),
    verified_at TIMESTAMPTZ,
    
    -- Decision
    decision TEXT CHECK (decision IN ('approve', 'reject')),
    access_duration_hours INTEGER,
    access_level TEXT CHECK (access_level IN ('full', 'limited', 'view')),
    decision_reason TEXT,
    requires_second_approval BOOLEAN DEFAULT false,
    decided_by UUID REFERENCES public.users(id),
    decided_at TIMESTAMPTZ,
    
    -- SLA Tracking
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sla_deadline TIMESTAMPTZ NOT NULL,
    time_remaining_minutes INTEGER GENERATED ALWAYS AS (
        EXTRACT(EPOCH FROM (sla_deadline - NOW())) / 60
    ) STORED,
    
    -- Documents
    documents_provided INTEGER DEFAULT 0,
    documents_metadata JSONB DEFAULT '[]',
    
    -- Notes
    notes TEXT,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### emergency_communications

Logs all communications between admins and requesters.

```sql
CREATE TABLE public.emergency_communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES public.emergency_requests(id) ON DELETE CASCADE,
    sent_by UUID NOT NULL REFERENCES public.users(id),
    method TEXT NOT NULL CHECK (method IN ('email', 'sms', 'phone')),
    subject TEXT,
    message TEXT NOT NULL,
    recipient TEXT NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### emergency_access_grants

Tracks approved access grants with expiration.

```sql
CREATE TABLE public.emergency_access_grants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES public.emergency_requests(id) ON DELETE CASCADE,
    granted_by UUID NOT NULL REFERENCES public.users(id),
    access_level TEXT NOT NULL CHECK (access_level IN ('full', 'limited', 'view')),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    revoked_by UUID REFERENCES public.users(id),
    revoked_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### admin_audit_logs

Comprehensive audit trail for all administrative actions.

```sql
CREATE TABLE public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID NOT NULL REFERENCES public.users(id),
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID NOT NULL,
    details JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### API Endpoints

#### POST /api/emergency/submit

User-facing endpoint for submitting emergency requests.

**Request Body**:
```typescript
{
  requester_name: string
  requester_email: string
  requester_phone: string
  requester_relationship: string
  account_owner_name: string
  account_owner_email: string
  request_type: 'Death Certificate' | 'Medical Emergency' | 'Legal Authorization' | 'Accident' | 'Other'
  reason: string
  documents: File[]
}
```

**Response**:
```typescript
{
  success: boolean
  requestId: string
  message: string
}
```

**Logic**:
1. Validate all required fields
2. Calculate priority based on request_type
3. Set SLA deadline (Urgent: 2h, High: 4h, Normal: 8h)
4. Upload documents to storage
5. Create emergency_request record
6. Notify admins via internal notifications
7. Send email to operations team
8. Return request ID to user

#### GET /api/admin/emergency/requests

Fetch all emergency requests for admin dashboard.

**Query Parameters**:
- `status`: Filter by status (optional)
- `priority`: Filter by priority (optional)
- `verification_status`: Filter by verification status (optional)

**Response**:
```typescript
{
  requests: Array<{
    id: string
    requester_name: string
    requester_email: string
    requester_phone: string
    account_owner: string
    request_type: string
    verification_status: string
    priority: string
    status: string
    submitted_at: string
    sla_deadline: string
    time_remaining: number
    documents_provided: number
    notes: string
  }>
}
```

**Logic**:
1. Authenticate admin user
2. Check admin permissions
3. Fetch requests ordered by time_remaining_minutes ASC
4. Calculate time_remaining for each request
5. Return formatted data

#### POST /api/admin/emergency/verify

Update verification status for a request.

**Request Body**:
```typescript
{
  requestId: string
  checks: {
    identity: boolean
    relationship: boolean
    documentation: boolean
    authorization: boolean
  }
  notes: string
  status: 'Verified' | 'Needs Review' | 'Rejected'
}
```

**Response**:
```typescript
{
  success: boolean
  data: EmergencyRequest
}
```

**Logic**:
1. Authenticate admin
2. Update emergency_requests record
3. Set verification_status, verification_checks, verification_notes, verified_by, verified_at
4. Log action in admin_audit_logs
5. Return updated record

#### POST /api/admin/emergency/communicate

Send communication to requester.

**Request Body**:
```typescript
{
  requestId: string
  method: 'email' | 'sms' | 'phone'
  subject?: string
  message: string
  recipient: string
}
```

**Response**:
```typescript
{
  success: boolean
  data: EmergencyCommunication
}
```

**Logic**:
1. Authenticate admin
2. Send email via sendMail() or SMS via SMS provider
3. Log communication in emergency_communications
4. Log action in admin_audit_logs
5. Return communication record

#### POST /api/admin/emergency/approve

Approve or reject an emergency request.

**Request Body**:
```typescript
{
  requestId: string
  decision: 'approve' | 'reject'
  accessDuration?: number  // hours
  accessLevel?: 'full' | 'limited' | 'view'
  reason: string
  requiresSecondApproval?: boolean
}
```

**Response**:
```typescript
{
  success: boolean
  data: EmergencyRequest
}
```

**Logic**:
1. Authenticate admin
2. Update emergency_requests with decision details
3. If approved and no second approval needed:
   - Create emergency_access_grants record
   - Calculate expires_at from accessDuration
4. If approved and second approval needed:
   - Set status to 'Pending Second Approval'
5. If rejected:
   - Set status to 'Rejected'
6. Send email notification to requester
7. Log action in admin_audit_logs
8. Return updated record

### Frontend Components

#### Emergency Request Submission Form

**Location**: `/emergency/request` (new page)

**Component Structure**:
```typescript
// app/emergency/request/page.tsx
export default function EmergencyRequestPage() {
  return <EmergencyRequestForm />
}

// components/emergency/emergency-request-form.tsx
export function EmergencyRequestForm() {
  // Form state
  // Document upload handling
  // Form validation
  // Submission logic
}
```

**Form Fields**:
- Requester Information: name, email, phone, relationship
- Account Owner Information: name, email
- Request Details: type, reason
- Document Uploads: death certificate, ID, relationship proof, legal docs

**Validation Rules**:
- All text fields required except phone
- Email format validation
- Phone format validation (if provided)
- At least one document required
- File size limit: 10MB per file
- Allowed file types: PDF, JPG, JPEG, PNG

#### Admin Dashboard Integration

**Existing Components** (already implemented):
- `EmergencyRequestsClient`: Main dashboard component
- `VerifyRequestModal`: Verification workflow modal
- `CommunicationModal`: Communication interface
- `ApprovalWorkflowModal`: Approval/rejection workflow

**Required Changes**:
- Replace mock data with API calls
- Add loading states
- Add error handling
- Implement data refresh after actions

## Data Models

### TypeScript Interfaces

```typescript
// types/emergency.ts

export interface EmergencyRequest {
  id: string
  requester_name: string
  requester_email: string
  requester_phone: string | null
  requester_relationship: string
  account_owner_id: string | null
  account_owner_name: string
  account_owner_email: string | null
  request_type: 'Death Certificate' | 'Medical Emergency' | 'Legal Authorization' | 'Accident' | 'Other'
  reason: string | null
  priority: 'Urgent' | 'High' | 'Normal'
  status: 'Pending' | 'In Review' | 'Verified' | 'Approved' | 'Rejected' | 'Pending Second Approval' | 'Access Expired'
  verification_status: 'Pending' | 'In Review' | 'Verified' | 'Rejected'
  verification_checks: VerificationChecks
  verification_notes: string | null
  verified_by: string | null
  verified_at: string | null
  decision: 'approve' | 'reject' | null
  access_duration_hours: number | null
  access_level: 'full' | 'limited' | 'view' | null
  decision_reason: string | null
  requires_second_approval: boolean
  decided_by: string | null
  decided_at: string | null
  submitted_at: string
  sla_deadline: string
  time_remaining_minutes: number
  documents_provided: number
  documents_metadata: DocumentMetadata[]
  notes: string | null
  created_at: string
  updated_at: string
}

export interface VerificationChecks {
  identity: boolean
  relationship: boolean
  documentation: boolean
  authorization: boolean
}

export interface DocumentMetadata {
  id: string
  name: string
  type: string
  size: number
  storage_path: string
  uploaded_at: string
}

export interface EmergencyCommunication {
  id: string
  request_id: string
  sent_by: string
  method: 'email' | 'sms' | 'phone'
  subject: string | null
  message: string
  recipient: string
  sent_at: string
  created_at: string
}

export interface EmergencyAccessGrant {
  id: string
  request_id: string
  granted_by: string
  access_level: 'full' | 'limited' | 'view'
  granted_at: string
  expires_at: string
  revoked_at: string | null
  revoked_by: string | null
  revoked_reason: string | null
  created_at: string
  updated_at: string
}

export interface AdminAuditLog {
  id: string
  admin_id: string
  action: string
  resource_type: string
  resource_id: string
  details: Record<string, any>
  ip_address: string | null
  user_agent: string | null
  created_at: string
}
```

### Priority Calculation Logic

```typescript
function calculatePriority(requestType: string): 'Urgent' | 'High' | 'Normal' {
  switch (requestType) {
    case 'Death Certificate':
    case 'Accident':
      return 'Urgent'
    case 'Medical Emergency':
      return 'High'
    default:
      return 'Normal'
  }
}
```

### SLA Deadline Calculation

```typescript
function calculateSLADeadline(priority: string, submittedAt: Date): Date {
  const deadline = new Date(submittedAt)
  
  switch (priority) {
    case 'Urgent':
      deadline.setHours(deadline.getHours() + 2)
      break
    case 'High':
      deadline.setHours(deadline.getHours() + 4)
      break
    case 'Normal':
      deadline.setHours(deadline.getHours() + 8)
      break
  }
  
  return deadline
}
```


## Security and Access Control

### Authentication and Authorization

#### Admin Access Control

All admin endpoints require:
1. **Authentication**: Valid Supabase session
2. **Authorization**: Admin role with emergency access permissions

```typescript
// Middleware pattern for admin endpoints
async function requireEmergencyAdminAccess(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('admin_user_roles')
    .select(`
      *,
      admin_roles!inner(permissions)
    `)
    .eq('user_id', userId)
    .eq('status', 'active')
    .single()
  
  if (error || !data) return false
  
  const permissions = data.admin_roles.permissions
  return permissions.all === true || 
         permissions.emergency?.includes('read') ||
         permissions.emergency?.includes('write')
}
```

#### Row Level Security (RLS) Policies

**emergency_requests**:
```sql
-- Admins with emergency permissions can read and update
CREATE POLICY "Admins can manage emergency requests" ON public.emergency_requests
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'emergency' ? 'read'
        )
    )
);

-- Service role has full access
CREATE POLICY "Service role full access" ON public.emergency_requests
FOR ALL USING (auth.role() = 'service_role');
```

**emergency_communications**:
```sql
CREATE POLICY "Admins can manage communications" ON public.emergency_communications
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'emergency' ? 'read'
        )
    )
);
```

**emergency_access_grants**:
```sql
CREATE POLICY "Admins can manage access grants" ON public.emergency_access_grants
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'emergency' ? 'write'
        )
    )
);
```

**admin_audit_logs**:
```sql
-- Admins can only read audit logs, not modify
CREATE POLICY "Admins can read audit logs" ON public.admin_audit_logs
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'audit' ? 'read'
        )
    )
);

-- Only service role can insert audit logs
CREATE POLICY "Service role can insert audit logs" ON public.admin_audit_logs
FOR INSERT WITH CHECK (auth.role() = 'service_role');
```

### Document Storage Security

#### Storage Bucket Configuration

```typescript
// Bucket: emergency-documents
// Structure: emergency-documents/{request_id}/{filename}

const bucketConfig = {
  name: 'emergency-documents',
  public: false,
  fileSizeLimit: 10485760, // 10MB
  allowedMimeTypes: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ]
}
```

#### Storage Policies

```sql
-- Only service role can upload documents
CREATE POLICY "Service role can upload documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'emergency-documents' AND
  auth.role() = 'service_role'
);

-- Admins with emergency permissions can download documents
CREATE POLICY "Admins can download emergency documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'emergency-documents' AND
  EXISTS (
    SELECT 1 FROM public.admin_user_roles aur
    JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
    WHERE aur.user_id = auth.uid() 
    AND aur.status = 'active'
    AND (
      ar.permissions->>'all' = 'true' OR 
      ar.permissions->'emergency' ? 'read'
    )
  )
);
```

#### Signed URL Generation

```typescript
async function generateDocumentSignedUrl(storagePath: string): Promise<string> {
  const { data, error } = await supabase
    .storage
    .from('emergency-documents')
    .createSignedUrl(storagePath, 3600) // 1 hour expiration
  
  if (error) throw error
  return data.signedUrl
}
```

### Data Protection

#### Sensitive Data Handling

1. **PII Encryption**: All requester and account owner data stored in encrypted columns
2. **Document Encryption**: Documents encrypted at rest in Supabase Storage
3. **Audit Trail**: All access to emergency requests logged with IP and user agent
4. **Data Retention**: Emergency requests retained for 7 years for compliance
5. **Access Revocation**: Automatic revocation of access grants after expiration

#### Rate Limiting

```typescript
// Rate limit for submission endpoint
const RATE_LIMIT = {
  maxRequests: 3,
  windowMs: 3600000, // 1 hour
  message: 'Too many emergency requests. Please contact support.'
}
```

## Error Handling

### Error Types and Responses

#### Validation Errors (400)

```typescript
{
  error: 'Validation failed',
  details: {
    field: 'requester_email',
    message: 'Invalid email format'
  }
}
```

#### Authentication Errors (401)

```typescript
{
  error: 'Unauthorized',
  message: 'Authentication required'
}
```

#### Authorization Errors (403)

```typescript
{
  error: 'Forbidden',
  message: 'Insufficient permissions to access emergency requests'
}
```

#### Not Found Errors (404)

```typescript
{
  error: 'Not found',
  message: 'Emergency request not found'
}
```

#### Server Errors (500)

```typescript
{
  error: 'Internal server error',
  message: 'An unexpected error occurred. Please try again.'
}
```

### Error Handling Patterns

#### API Route Error Handling

```typescript
export async function POST(request: NextRequest) {
  try {
    // Authenticate
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' }, 
        { status: 401 }
      )
    }
    
    // Authorize
    const hasAccess = await requireEmergencyAdminAccess(user.id)
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Forbidden', message: 'Insufficient permissions' },
        { status: 403 }
      )
    }
    
    // Parse and validate request
    const body = await request.json()
    const validation = validateRequestBody(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      )
    }
    
    // Process request
    const result = await processRequest(body)
    
    return NextResponse.json({ success: true, data: result })
    
  } catch (error) {
    console.error('Error in emergency request:', error)
    
    // Log error for monitoring
    await logError(error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

#### Frontend Error Handling

```typescript
async function submitEmergencyRequest(data: FormData) {
  try {
    setLoading(true)
    setError(null)
    
    const response = await fetch('/api/emergency/submit', {
      method: 'POST',
      body: data
    })
    
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || 'Failed to submit request')
    }
    
    const result = await response.json()
    setSuccess(true)
    setRequestId(result.requestId)
    
  } catch (error) {
    setError(error instanceof Error ? error.message : 'An error occurred')
    console.error('Submission error:', error)
  } finally {
    setLoading(false)
  }
}
```

### Document Upload Error Handling

```typescript
async function uploadDocument(file: File, requestId: string): Promise<string> {
  // Validate file size
  if (file.size > 10485760) {
    throw new Error('File size exceeds 10MB limit')
  }
  
  // Validate file type
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed')
  }
  
  // Upload to storage
  const fileName = `${Date.now()}-${file.name}`
  const storagePath = `${requestId}/${fileName}`
  
  const { data, error } = await supabase
    .storage
    .from('emergency-documents')
    .upload(storagePath, file)
  
  if (error) {
    console.error('Upload error:', error)
    throw new Error('Failed to upload document. Please try again.')
  }
  
  return storagePath
}
```

### Email Sending Error Handling

```typescript
async function sendEmergencyEmail(to: string, subject: string, html: string) {
  try {
    await sendMail({ to, subject, html })
  } catch (error) {
    console.error('Email sending failed:', error)
    
    // Log failure but don't throw - email is not critical for workflow
    await logEmailFailure({
      recipient: to,
      subject,
      error: error instanceof Error ? error.message : 'Unknown error'
    })
    
    // Could implement retry logic here
  }
}
```

### Database Transaction Error Handling

```typescript
async function approveEmergencyRequest(requestId: string, approvalData: ApprovalData) {
  const supabase = await createClient()
  
  try {
    // Start transaction-like operations
    
    // 1. Update request
    const { data: request, error: updateError } = await supabase
      .from('emergency_requests')
      .update({
        status: 'Approved',
        decision: 'approve',
        ...approvalData
      })
      .eq('id', requestId)
      .select()
      .single()
    
    if (updateError) throw updateError
    
    // 2. Create access grant
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + approvalData.accessDuration)
    
    const { error: grantError } = await supabase
      .from('emergency_access_grants')
      .insert({
        request_id: requestId,
        granted_by: approvalData.adminId,
        access_level: approvalData.accessLevel,
        expires_at: expiresAt.toISOString()
      })
    
    if (grantError) {
      // Rollback: revert request status
      await supabase
        .from('emergency_requests')
        .update({ status: 'Verified' })
        .eq('id', requestId)
      
      throw grantError
    }
    
    // 3. Log audit
    await supabase
      .from('admin_audit_logs')
      .insert({
        admin_id: approvalData.adminId,
        action: 'emergency_approve',
        resource_type: 'emergency_request',
        resource_id: requestId,
        details: approvalData
      })
    
    return request
    
  } catch (error) {
    console.error('Approval transaction failed:', error)
    throw new Error('Failed to approve request. Please try again.')
  }
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified the following redundancies and consolidations:

**Redundancies Eliminated**:
1. Properties 1.2, 1.3, 1.4, 1.5, 2.2, 3.2 all test enum constraints - consolidated into Property 1
2. Properties 2.3, 2.4, 3.3, 3.4 all test foreign key constraints - consolidated into Property 2
3. Properties 4.1 and 4.2 test the same authentication failure - consolidated into example test
4. Properties 7.1, 7.2, 7.3 test email sending - consolidated into Property 3
5. Properties 8.1, 8.2 test SMS sending - consolidated into Property 4
6. Properties 9.1, 9.2 test verification update - consolidated into Property 5
7. Properties 10.1, 10.2, 10.3, 10.4 test approval workflow - consolidated into Property 6
8. Properties 14.1, 14.2, 14.3, 14.4, 14.5 test audit logging - consolidated into Property 7

**Properties Retained**:
- Each remaining property provides unique validation value
- Properties cover different aspects: data integrity, business logic, notifications, security, and audit

### Property 1: Enum Constraint Validation

*For any* emergency request, access grant, or communication record, when attempting to set an enum field (verification_status, priority, status, request_type, access_level, method) to a value, the system should accept the value if and only if it is in the defined set of valid values for that field.

**Validates: Requirements 1.2, 1.3, 1.4, 1.5, 2.2, 3.2**

### Property 2: Referential Integrity

*For any* emergency communication or access grant, when the parent emergency request is deleted, all associated child records (communications and grants) should also be deleted due to CASCADE constraints, and when attempting to create a child record with a non-existent parent ID, the operation should fail.

**Validates: Requirements 2.3, 2.4, 3.3, 3.4**

### Property 3: Email Communication Round Trip

*For any* emergency request and admin-composed email message, when an admin sends an email through the communication modal, the system should call sendMail with the correct recipient (requester_email), subject, and message content, and if successful, should create a corresponding record in emergency_communications with matching details.

**Validates: Requirements 7.1, 7.2, 7.3, 7.5**

### Property 4: SMS Message Truncation

*For any* SMS message, when the message length exceeds 160 characters, the system should truncate it to 157 characters and append "..." (ellipsis), and when the message is 160 characters or less, it should be sent unmodified.

**Validates: Requirements 8.3**

### Property 5: Verification Update Completeness

*For any* emergency request and verification data, when an admin submits verification through the /api/admin/emergency/verify endpoint, the system should update all verification fields (verification_status, verification_checks, verification_notes, verified_by, verified_at) atomically and create a corresponding audit log entry with action "emergency_verification".

**Validates: Requirements 9.1, 9.2, 9.3**

### Property 6: Approval Workflow State Transitions

*For any* emergency request, when an admin approves the request:
- If requires_second_approval is false, the status should become "Approved" and an emergency_access_grants record should be created with expires_at = granted_at + access_duration_hours
- If requires_second_approval is true, the status should become "Pending Second Approval" and no access grant should be created
- When an admin rejects the request, the status should become "Rejected" and no access grant should be created

**Validates: Requirements 10.1, 10.2, 10.3, 10.4**

### Property 7: Audit Log Completeness

*For any* administrative action (verification, communication, approval, rejection, grant creation, grant revocation), the system should create an audit log entry in admin_audit_logs containing admin_id, action type, resource_type "emergency_request", resource_id, and details JSONB with action-specific information.

**Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.5, 14.6**

### Property 8: Request Ordering by SLA

*For any* set of emergency requests, when fetched through the GET /api/admin/emergency/requests endpoint, the requests should be ordered by time_remaining_minutes in ascending order (most urgent first).

**Validates: Requirements 4.4**

### Property 9: Time Remaining Calculation

*For any* emergency request with an sla_deadline, the time_remaining_minutes should equal (sla_deadline - current_time) converted to minutes, and this value should be recalculated on each query.

**Validates: Requirements 4.5, 13.1**

### Property 10: Form Validation Rejection

*For any* emergency request submission, when required fields (requester_name, requester_email, account_owner_name, request_type) are missing or invalid, the system should reject the submission and return validation errors without creating a database record.

**Validates: Requirements 5.3**

### Property 11: Request Creation with Correct Defaults

*For any* valid emergency request submission, the system should create a new emergency_request record with status "Pending", verification_status "Pending", and priority calculated based on request_type (Death Certificate/Accident → Urgent, Medical Emergency → High, others → Normal).

**Validates: Requirements 5.5, 5.6**

### Property 12: SLA Deadline Calculation

*For any* emergency request, the sla_deadline should be set to submitted_at + duration, where duration is 2 hours for Urgent priority, 4 hours for High priority, and 8 hours for Normal priority.

**Validates: Requirements 5.7**

### Property 13: Document Upload and Metadata Storage

*For any* emergency request with uploaded documents, each document should be stored in the "emergency-documents" bucket at path {request_id}/{filename}, and the documents_metadata JSONB field should contain an array of objects with name, type, size, upload_at, and storage_path for each uploaded file.

**Validates: Requirements 12.4, 12.5, 12.6**

### Property 14: File Type and Size Validation

*For any* file upload attempt, the system should accept files with types PDF, JPG, JPEG, or PNG and size ≤ 10MB, and reject all other files with an appropriate error message.

**Validates: Requirements 12.2, 12.3**

### Property 15: Signed URL Generation

*For any* document in the emergency-documents bucket, when an admin requests access, the system should generate a signed URL with 1 hour (3600 seconds) expiration time.

**Validates: Requirements 12.7, 12.8**

### Property 16: Admin Notification Creation

*For any* newly created emergency request, the system should query admin_user_roles to find all active admins with emergency permissions and create an internal notification for each admin with type "emergency_request_submitted", priority matching the request priority, and status "unread".

**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

### Property 17: Operations Team Email Notification

*For any* newly created emergency request, the system should send an email to the operations team address containing requester_name, account_owner_name, request_type, priority, submitted_at, and a link to the admin dashboard.

**Validates: Requirements 6.6, 6.7**

### Property 18: Requester Decision Notification

*For any* emergency request decision (approve or reject), the system should send an email notification to the requester_email address containing the decision outcome and relevant details (access level and duration if approved, reason if rejected).

**Validates: Requirements 10.5**

### Property 19: SLA Status Classification

*For any* emergency request, when time_remaining_minutes < 15, the request should be classified as "SLA Critical", and when time_remaining_minutes < 0, the request should be classified as "SLA Breached".

**Validates: Requirements 13.2, 13.3**

### Property 20: SLA Breached Requests Priority Sorting

*For any* list of emergency requests displayed in the frontend, requests with "SLA Breached" status should appear at the top of the list regardless of the selected sort order.

**Validates: Requirements 13.5**

### Property 21: SLA Critical Escalation

*For any* emergency request that becomes SLA Critical (time_remaining_minutes < 15), the system should send an escalation notification to senior admins.

**Validates: Requirements 13.6**

### Property 22: Access Grant Expiration

*For any* emergency access grant where current_time > expires_at, when the expiration job runs, the system should mark the grant as expired, update the associated emergency_request status to "Access Expired", send an email notification to the requester, and create an audit log entry with action "emergency_access_revoked".

**Validates: Requirements 15.2, 15.3, 15.4**

### Property 23: Manual Access Revocation

*For any* emergency access grant, when an admin manually revokes access, the system should set revoked_at to current time, revoked_by to admin_id, revoked_reason to the provided reason, and create an audit log entry with action "emergency_access_revoked".

**Validates: Requirements 15.5, 15.6**


## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

- **Unit Tests**: Verify specific examples, edge cases, error conditions, and integration points
- **Property Tests**: Verify universal properties across all inputs through randomization

Both approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Property-Based Testing Configuration

**Library Selection**: 
- **JavaScript/TypeScript**: `fast-check` (recommended for Next.js projects)
- Alternative: `jsverify`

**Configuration Requirements**:
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `// Feature: admin-emergency-requests-system, Property {number}: {property_text}`

**Example Property Test Structure**:

```typescript
import fc from 'fast-check'
import { describe, it, expect } from 'vitest'

describe('Emergency Requests - Property Tests', () => {
  // Feature: admin-emergency-requests-system, Property 1: Enum Constraint Validation
  it('should accept only valid enum values for verification_status', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Pending', 'In Review', 'Verified', 'Rejected'),
        async (status) => {
          const request = await createEmergencyRequest({ verification_status: status })
          expect(request.verification_status).toBe(status)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 1: Enum Constraint Validation
  it('should reject invalid enum values for verification_status', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !['Pending', 'In Review', 'Verified', 'Rejected'].includes(s)),
        async (invalidStatus) => {
          await expect(
            createEmergencyRequest({ verification_status: invalidStatus })
          ).rejects.toThrow()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 9: Time Remaining Calculation
  it('should calculate time_remaining_minutes correctly', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 480 }), // 1 to 480 minutes
        async (minutesFromNow) => {
          const now = new Date()
          const deadline = new Date(now.getTime() + minutesFromNow * 60000)
          
          const request = await createEmergencyRequest({
            submitted_at: now.toISOString(),
            sla_deadline: deadline.toISOString()
          })
          
          const fetched = await fetchEmergencyRequest(request.id)
          expect(fetched.time_remaining_minutes).toBeCloseTo(minutesFromNow, 0)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 11: Request Creation with Correct Defaults
  it('should set correct priority based on request_type', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Death Certificate', 'Accident', 'Medical Emergency', 'Legal Authorization', 'Other'),
        async (requestType) => {
          const request = await createEmergencyRequest({ request_type: requestType })
          
          const expectedPriority = 
            ['Death Certificate', 'Accident'].includes(requestType) ? 'Urgent' :
            requestType === 'Medical Emergency' ? 'High' :
            'Normal'
          
          expect(request.priority).toBe(expectedPriority)
        }
      ),
      { numRuns: 100 }
    )
  })
})
```

### Unit Testing Strategy

Unit tests should focus on:

1. **Schema Validation**:
   - Table existence and structure
   - Index creation
   - RLS policy configuration
   - Foreign key constraints

2. **API Endpoint Behavior**:
   - Authentication failures (401)
   - Authorization failures (403)
   - Successful operations (200)
   - Error handling (500)
   - Request/response format validation

3. **Edge Cases**:
   - Empty form submissions
   - Missing required fields
   - Invalid file types
   - File size limits
   - Email sending failures
   - Database connection errors

4. **Integration Points**:
   - Supabase client integration
   - Storage bucket operations
   - Email service integration
   - Notification system integration

5. **UI Component Behavior**:
   - Form validation display
   - Loading states
   - Error message display
   - Modal interactions
   - Data refresh after actions

**Example Unit Test Structure**:

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { createClient } from '@/utils/supabase/server'

describe('Emergency Request Submission API', () => {
  let supabase: any
  
  beforeEach(async () => {
    supabase = await createClient()
  })
  
  afterEach(async () => {
    // Cleanup test data
  })

  it('should return 401 when user is not authenticated', async () => {
    const response = await fetch('/api/emergency/submit', {
      method: 'POST',
      body: JSON.stringify({})
    })
    
    expect(response.status).toBe(401)
  })

  it('should reject submission with missing required fields', async () => {
    const response = await fetch('/api/emergency/submit', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer valid-token' },
      body: JSON.stringify({
        requester_name: 'John Doe'
        // Missing other required fields
      })
    })
    
    expect(response.status).toBe(400)
    const data = await response.json()
    expect(data.error).toBe('Validation failed')
  })

  it('should create emergency request with valid data', async () => {
    const requestData = {
      requester_name: 'John Doe',
      requester_email: 'john@example.com',
      requester_phone: '+1234567890',
      account_owner_name: 'Jane Doe',
      account_owner_email: 'jane@example.com',
      request_type: 'Death Certificate',
      reason: 'Need access to accounts',
      documents: []
    }
    
    const response = await fetch('/api/emergency/submit', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer valid-token' },
      body: JSON.stringify(requestData)
    })
    
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data.success).toBe(true)
    expect(data.requestId).toBeDefined()
    
    // Verify database record
    const { data: request } = await supabase
      .from('emergency_requests')
      .select('*')
      .eq('id', data.requestId)
      .single()
    
    expect(request.status).toBe('Pending')
    expect(request.verification_status).toBe('Pending')
    expect(request.priority).toBe('Urgent')
  })

  it('should reject files larger than 10MB', async () => {
    const largeFile = new File([new ArrayBuffer(11 * 1024 * 1024)], 'large.pdf')
    
    const formData = new FormData()
    formData.append('document', largeFile)
    
    const response = await uploadDocument(formData)
    
    expect(response.error).toContain('10MB limit')
  })

  it('should accept valid file types', async () => {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
    
    for (const type of validTypes) {
      const file = new File(['content'], 'test.pdf', { type })
      const result = await validateFileType(file)
      expect(result.valid).toBe(true)
    }
  })
})

describe('Emergency Request Admin API', () => {
  it('should fetch requests ordered by time_remaining', async () => {
    // Create multiple requests with different SLA deadlines
    const request1 = await createEmergencyRequest({ 
      sla_deadline: new Date(Date.now() + 60 * 60000).toISOString() // 60 min
    })
    const request2 = await createEmergencyRequest({ 
      sla_deadline: new Date(Date.now() + 30 * 60000).toISOString() // 30 min
    })
    const request3 = await createEmergencyRequest({ 
      sla_deadline: new Date(Date.now() + 120 * 60000).toISOString() // 120 min
    })
    
    const response = await fetch('/api/admin/emergency/requests', {
      headers: { 'Authorization': 'Bearer admin-token' }
    })
    
    const { requests } = await response.json()
    
    // Should be ordered: request2, request1, request3
    expect(requests[0].id).toBe(request2.id)
    expect(requests[1].id).toBe(request1.id)
    expect(requests[2].id).toBe(request3.id)
  })

  it('should create audit log on verification', async () => {
    const request = await createEmergencyRequest()
    
    await fetch('/api/admin/emergency/verify', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer admin-token' },
      body: JSON.stringify({
        requestId: request.id,
        checks: { identity: true, relationship: true, documentation: true, authorization: true },
        notes: 'All checks passed',
        status: 'Verified'
      })
    })
    
    const { data: auditLog } = await supabase
      .from('admin_audit_logs')
      .select('*')
      .eq('resource_id', request.id)
      .eq('action', 'emergency_verification')
      .single()
    
    expect(auditLog).toBeDefined()
    expect(auditLog.details.status).toBe('Verified')
  })
})
```

### Test Coverage Goals

- **Database Schema**: 100% of tables, indexes, and policies
- **API Endpoints**: 100% of routes and error paths
- **Business Logic**: 100% of priority calculation, SLA calculation, and state transitions
- **Property Tests**: All 23 correctness properties
- **Unit Tests**: All edge cases and error conditions
- **Integration Tests**: All external service integrations (email, storage, notifications)

### Continuous Integration

Tests should run on:
- Every pull request
- Before deployment to staging
- Before deployment to production

**CI Configuration Example**:

```yaml
name: Test Emergency Requests System

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run test:unit
      - run: npm run test:property
      - run: npm run test:integration
```

### Test Data Management

**Test Database**:
- Use separate Supabase project for testing
- Reset database state before each test suite
- Use transactions for test isolation where possible

**Mock Data Generators**:

```typescript
// Test data generators
export function generateEmergencyRequest(overrides = {}) {
  return {
    requester_name: faker.name.fullName(),
    requester_email: faker.internet.email(),
    requester_phone: faker.phone.number(),
    account_owner_name: faker.name.fullName(),
    account_owner_email: faker.internet.email(),
    request_type: faker.helpers.arrayElement(['Death Certificate', 'Medical Emergency', 'Legal Authorization']),
    reason: faker.lorem.paragraph(),
    ...overrides
  }
}

export function generateDocument() {
  return new File(
    [faker.lorem.paragraphs()],
    faker.system.fileName(),
    { type: 'application/pdf' }
  )
}
```

