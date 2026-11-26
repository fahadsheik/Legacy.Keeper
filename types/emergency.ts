// Emergency Request System Types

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
  identity?: boolean
  relationship?: boolean
  documentation?: boolean
  authorization?: boolean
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

export interface EmergencyRequestSubmission {
  requester_name: string
  requester_email: string
  requester_phone?: string
  requester_relationship: string
  account_owner_name: string
  account_owner_email: string
  request_type: 'Death Certificate' | 'Medical Emergency' | 'Legal Authorization' | 'Accident' | 'Other'
  reason: string
}
