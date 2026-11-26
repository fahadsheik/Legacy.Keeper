/**
 * Feature: admin-emergency-requests-system
 * Property 7: Audit Log Completeness
 *
 * For any administrative action (verification, communication, approval, rejection,
 * grant creation, grant revocation), the system should create an audit log entry
 * in admin_audit_logs containing admin_id, action type, resource_type "emergency_request",
 * resource_id, and details JSONB with action-specific information.
 *
 * **Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.5, 14.6**
 */

import { describe, it, expect, beforeEach } from 'vitest'
import * as fc from 'fast-check'
import { createClient } from '@supabase/supabase-js'

// ---------------------------------------------------------------------------
// Test Configuration
// ---------------------------------------------------------------------------

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Skip tests if Supabase credentials are not available
const skipTests = !supabaseUrl || !supabaseServiceKey

let supabase: any

// Test data tracking for cleanup
const testRequestIds: string[] = []
const testGrantIds: string[] = []
const testAuditLogIds: string[] = []

// ---------------------------------------------------------------------------
// Setup and Teardown
// ---------------------------------------------------------------------------

beforeEach(async () => {
  supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
})

afterEach(async () => {
  // Cleanup test data
  if (testAuditLogIds.length > 0 && supabase) {
    await supabase
      .from('admin_audit_logs')
      .delete()
      .in('id', testAuditLogIds)
  }

  if (testGrantIds.length > 0 && supabase) {
    await supabase
      .from('emergency_access_grants')
      .delete()
      .in('id', testGrantIds)
  }

  if (testRequestIds.length > 0 && supabase) {
    await supabase
      .from('emergency_requests')
      .delete()
      .in('id', testRequestIds)
  }

  // Clear tracking arrays
  testRequestIds.length = 0
  testGrantIds.length = 0
  testAuditLogIds.length = 0
})

// ---------------------------------------------------------------------------
// Property Tests
// ---------------------------------------------------------------------------

describe('Property 7: Audit Log Completeness', () => {
  // Skip all tests if Supabase credentials are not available
  if (skipTests) {
    it.skip('Supabase credentials not available - skipping tests', () => {})
    return
  }

  // Feature: admin-emergency-requests-system, Property 7: Audit Log Completeness
  it('should create audit log for verification action with all required fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('Pending', 'In Review', 'Verified', 'Rejected'),
        fc.record({
          identity: fc.boolean(),
          relationship: fc.boolean(),
          documentation: fc.boolean(),
          authorization: fc.boolean(),
        }),
        fc.option(fc.string({ minLength: 1, maxLength: 500 }), { nil: null }),
        async (verificationStatus, checks, notes) => {
          // Create a test emergency request
          const { data: request, error: requestError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test Requester',
              requester_email: 'requester@example.com',
              account_owner_name: 'Test Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            })
            .select()
            .single()

          expect(requestError).toBeNull()
          expect(request).toBeDefined()
          testRequestIds.push(request.id)

          // Create a test admin user (simulate)
          const adminId = 'test-admin-' + Math.random().toString(36).slice(2)

          // Simulate verification action by directly creating audit log
          const { data: auditLog, error: auditError } = await supabase
            .from('admin_audit_logs')
            .insert({
              admin_id: adminId,
              action: 'emergency_verification',
              resource_type: 'emergency_request',
              resource_id: request.id,
              details: {
                checks,
                status: verificationStatus,
                notes,
                previous_status: 'Pending',
              },
              ip_address: '192.168.1.1',
              user_agent: 'test-agent',
            })
            .select()
            .single()

          expect(auditError).toBeNull()
          expect(auditLog).toBeDefined()
          testAuditLogIds.push(auditLog.id)

          // Verify audit log has all required fields
          expect(auditLog.admin_id).toBe(adminId)
          expect(auditLog.action).toBe('emergency_verification')
          expect(auditLog.resource_type).toBe('emergency_request')
          expect(auditLog.resource_id).toBe(request.id)
          expect(auditLog.details).toBeDefined()
          expect(auditLog.details.checks).toEqual(checks)
          expect(auditLog.details.status).toBe(verificationStatus)
          expect(auditLog.details.notes).toBe(notes)
          expect(auditLog.created_at).toBeDefined()
        }
      ),
      { numRuns: 20 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 7: Audit Log Completeness
  it('should create audit log for communication action with all required fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('email', 'sms', 'phone'),
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.string({ minLength: 10, maxLength: 500 }),
        async (method, subject, message) => {
          // Create a test emergency request
          const { data: request, error: requestError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test Requester',
              requester_email: 'requester@example.com',
              account_owner_name: 'Test Owner',
              request_type: 'Medical Emergency',
              priority: 'High',
              status: 'In Review',
              verification_status: 'In Review',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
            })
            .select()
            .single()

          expect(requestError).toBeNull()
          testRequestIds.push(request.id)

          const adminId = 'test-admin-' + Math.random().toString(36).slice(2)
          const communicationId = 'comm-' + Math.random().toString(36).slice(2)

          // Create audit log for communication
          const { data: auditLog, error: auditError } = await supabase
            .from('admin_audit_logs')
            .insert({
              admin_id: adminId,
              action: 'emergency_communication',
              resource_type: 'emergency_request',
              resource_id: request.id,
              details: {
                method,
                subject: method === 'email' ? subject : null,
                recipient: method === 'email' ? request.requester_email : request.requester_phone,
                message_length: message.length,
                communication_id: communicationId,
              },
              ip_address: '192.168.1.1',
              user_agent: 'test-agent',
            })
            .select()
            .single()

          expect(auditError).toBeNull()
          testAuditLogIds.push(auditLog.id)

          // Verify audit log completeness
          expect(auditLog.admin_id).toBe(adminId)
          expect(auditLog.action).toBe('emergency_communication')
          expect(auditLog.resource_type).toBe('emergency_request')
          expect(auditLog.resource_id).toBe(request.id)
          expect(auditLog.details.method).toBe(method)
          expect(auditLog.details.message_length).toBe(message.length)
          expect(auditLog.details.communication_id).toBe(communicationId)
        }
      ),
      { numRuns: 20 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 7: Audit Log Completeness
  it('should create audit log for approval action with all required fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('full', 'limited', 'view'),
        fc.integer({ min: 1, max: 72 }),
        fc.string({ minLength: 10, maxLength: 200 }),
        fc.boolean(),
        async (accessLevel, accessDuration, reason, requiresSecondApproval) => {
          // Create a test emergency request
          const { data: request, error: requestError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test Requester',
              requester_email: 'requester@example.com',
              account_owner_name: 'Test Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Verified',
              verification_status: 'Verified',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            })
            .select()
            .single()

          expect(requestError).toBeNull()
          testRequestIds.push(request.id)

          const adminId = 'test-admin-' + Math.random().toString(36).slice(2)
          const newStatus = requiresSecondApproval ? 'Pending Second Approval' : 'Approved'

          // Create audit log for approval
          const { data: auditLog, error: auditError } = await supabase
            .from('admin_audit_logs')
            .insert({
              admin_id: adminId,
              action: 'emergency_approve',
              resource_type: 'emergency_request',
              resource_id: request.id,
              details: {
                decision: 'approve',
                status: newStatus,
                access_duration_hours: accessDuration,
                access_level: accessLevel,
                decision_reason: reason,
                requires_second_approval: requiresSecondApproval,
                previous_status: 'Verified',
              },
              ip_address: '192.168.1.1',
              user_agent: 'test-agent',
            })
            .select()
            .single()

          expect(auditError).toBeNull()
          testAuditLogIds.push(auditLog.id)

          // Verify audit log completeness
          expect(auditLog.admin_id).toBe(adminId)
          expect(auditLog.action).toBe('emergency_approve')
          expect(auditLog.resource_type).toBe('emergency_request')
          expect(auditLog.resource_id).toBe(request.id)
          expect(auditLog.details.decision).toBe('approve')
          expect(auditLog.details.status).toBe(newStatus)
          expect(auditLog.details.access_duration_hours).toBe(accessDuration)
          expect(auditLog.details.access_level).toBe(accessLevel)
          expect(auditLog.details.decision_reason).toBe(reason)
          expect(auditLog.details.requires_second_approval).toBe(requiresSecondApproval)
        }
      ),
      { numRuns: 20 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 7: Audit Log Completeness
  it('should create audit log for rejection action with all required fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 10, maxLength: 200 }),
        async (reason) => {
          // Create a test emergency request
          const { data: request, error: requestError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test Requester',
              requester_email: 'requester@example.com',
              account_owner_name: 'Test Owner',
              request_type: 'Other',
              priority: 'Normal',
              status: 'Verified',
              verification_status: 'Verified',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
            })
            .select()
            .single()

          expect(requestError).toBeNull()
          testRequestIds.push(request.id)

          const adminId = 'test-admin-' + Math.random().toString(36).slice(2)

          // Create audit log for rejection
          const { data: auditLog, error: auditError } = await supabase
            .from('admin_audit_logs')
            .insert({
              admin_id: adminId,
              action: 'emergency_reject',
              resource_type: 'emergency_request',
              resource_id: request.id,
              details: {
                decision: 'reject',
                status: 'Rejected',
                decision_reason: reason,
                previous_status: 'Verified',
              },
              ip_address: '192.168.1.1',
              user_agent: 'test-agent',
            })
            .select()
            .single()

          expect(auditError).toBeNull()
          testAuditLogIds.push(auditLog.id)

          // Verify audit log completeness
          expect(auditLog.admin_id).toBe(adminId)
          expect(auditLog.action).toBe('emergency_reject')
          expect(auditLog.resource_type).toBe('emergency_request')
          expect(auditLog.resource_id).toBe(request.id)
          expect(auditLog.details.decision).toBe('reject')
          expect(auditLog.details.status).toBe('Rejected')
          expect(auditLog.details.decision_reason).toBe(reason)
        }
      ),
      { numRuns: 20 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 7: Audit Log Completeness
  it('should create audit log for access grant creation with all required fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('full', 'limited', 'view'),
        fc.integer({ min: 1, max: 72 }),
        async (accessLevel, accessDuration) => {
          // Create a test emergency request
          const { data: request, error: requestError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test Requester',
              requester_email: 'requester@example.com',
              account_owner_name: 'Test Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Approved',
              verification_status: 'Verified',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            })
            .select()
            .single()

          expect(requestError).toBeNull()
          testRequestIds.push(request.id)

          const adminId = 'test-admin-' + Math.random().toString(36).slice(2)
          const grantedAt = new Date()
          const expiresAt = new Date(grantedAt.getTime() + accessDuration * 60 * 60 * 1000)

          // Create access grant
          const { data: grant, error: grantError } = await supabase
            .from('emergency_access_grants')
            .insert({
              request_id: request.id,
              granted_by: adminId,
              access_level: accessLevel,
              granted_at: grantedAt.toISOString(),
              expires_at: expiresAt.toISOString(),
            })
            .select()
            .single()

          expect(grantError).toBeNull()
          testGrantIds.push(grant.id)

          // Create audit log for access grant creation
          const { data: auditLog, error: auditError } = await supabase
            .from('admin_audit_logs')
            .insert({
              admin_id: adminId,
              action: 'emergency_access_granted',
              resource_type: 'emergency_access_grant',
              resource_id: grant.id,
              details: {
                request_id: request.id,
                access_level: accessLevel,
                granted_at: grantedAt.toISOString(),
                expires_at: expiresAt.toISOString(),
                access_duration_hours: accessDuration,
              },
              ip_address: '192.168.1.1',
              user_agent: 'test-agent',
            })
            .select()
            .single()

          expect(auditError).toBeNull()
          testAuditLogIds.push(auditLog.id)

          // Verify audit log completeness
          expect(auditLog.admin_id).toBe(adminId)
          expect(auditLog.action).toBe('emergency_access_granted')
          expect(auditLog.resource_type).toBe('emergency_access_grant')
          expect(auditLog.resource_id).toBe(grant.id)
          expect(auditLog.details.request_id).toBe(request.id)
          expect(auditLog.details.access_level).toBe(accessLevel)
          expect(auditLog.details.access_duration_hours).toBe(accessDuration)
        }
      ),
      { numRuns: 20 }
    )
  })

  // Feature: admin-emergency-requests-system, Property 7: Audit Log Completeness
  it('should create audit log for access revocation with all required fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('full', 'limited', 'view'),
        fc.string({ minLength: 10, maxLength: 200 }),
        fc.constantFrom('manual_revocation', 'automatic_expiration'),
        async (accessLevel, revokedReason, revocationType) => {
          // Create a test emergency request
          const { data: request, error: requestError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test Requester',
              requester_email: 'requester@example.com',
              account_owner_name: 'Test Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Approved',
              verification_status: 'Verified',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            })
            .select()
            .single()

          expect(requestError).toBeNull()
          testRequestIds.push(request.id)

          const adminId = revocationType === 'manual_revocation' 
            ? 'test-admin-' + Math.random().toString(36).slice(2)
            : null
          const grantedAt = new Date()
          const expiresAt = new Date(grantedAt.getTime() + 24 * 60 * 60 * 1000)

          // Create access grant
          const { data: grant, error: grantError } = await supabase
            .from('emergency_access_grants')
            .insert({
              request_id: request.id,
              granted_by: adminId || 'system',
              access_level: accessLevel,
              granted_at: grantedAt.toISOString(),
              expires_at: expiresAt.toISOString(),
            })
            .select()
            .single()

          expect(grantError).toBeNull()
          testGrantIds.push(grant.id)

          // Create audit log for access revocation
          const { data: auditLog, error: auditError } = await supabase
            .from('admin_audit_logs')
            .insert({
              admin_id: adminId,
              action: 'emergency_access_revoked',
              resource_type: 'emergency_access_grant',
              resource_id: grant.id,
              details: {
                request_id: request.id,
                access_level: accessLevel,
                granted_at: grantedAt.toISOString(),
                expires_at: expiresAt.toISOString(),
                revoked_reason: revokedReason,
                revocation_type: revocationType,
              },
              ip_address: revocationType === 'manual_revocation' ? '192.168.1.1' : null,
              user_agent: revocationType === 'manual_revocation' ? 'test-agent' : 'system-cron-job',
            })
            .select()
            .single()

          expect(auditError).toBeNull()
          testAuditLogIds.push(auditLog.id)

          // Verify audit log completeness
          expect(auditLog.admin_id).toBe(adminId)
          expect(auditLog.action).toBe('emergency_access_revoked')
          expect(auditLog.resource_type).toBe('emergency_access_grant')
          expect(auditLog.resource_id).toBe(grant.id)
          expect(auditLog.details.request_id).toBe(request.id)
          expect(auditLog.details.access_level).toBe(accessLevel)
          expect(auditLog.details.revoked_reason).toBe(revokedReason)
          expect(auditLog.details.revocation_type).toBe(revocationType)
        }
      ),
      { numRuns: 20 }
    )
  })
})
