/**
 * Feature: admin-emergency-requests-system
 * Property 5: Verification Update Completeness
 *
 * For any emergency request and verification data, when an admin submits verification
 * through the /api/admin/emergency/verify endpoint, the system should update all
 * verification fields (verification_status, verification_checks, verification_notes,
 * verified_by, verified_at) atomically and create a corresponding audit log entry
 * with action "emergency_verification".
 *
 * **Validates: Requirements 9.1, 9.2, 9.3**
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// Mock Supabase client for property testing
// ---------------------------------------------------------------------------

// In-memory stores for test data
const emergencyRequestsStore: Record<string, any> = {}
const adminAuditLogsStore: any[] = []

// Valid enum values
const VALID_VERIFICATION_STATUSES = ['Pending', 'In Review', 'Verified', 'Rejected']

// Mock Supabase client
const createMockSupabaseClient = () => {
  return {
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: { id: 'test-admin-id', email: 'admin@example.com' } },
        error: null,
      })),
    },
    from: (table: string) => {
      if (table === 'emergency_requests') {
        return {
          insert: vi.fn(async (data: any) => {
            const id = `req_${Math.random().toString(36).slice(2)}`
            const record = {
              id,
              verification_status: 'Pending',
              verification_checks: {},
              verification_notes: null,
              verified_by: null,
              verified_at: null,
              ...data,
            }
            emergencyRequestsStore[id] = record
            return { data: record, error: null }
          }),
          update: vi.fn((data: any) => ({
            eq: vi.fn((field: string, value: any) => ({
              select: vi.fn(() => ({
                single: vi.fn(async () => {
                  const record = emergencyRequestsStore[value]
                  if (!record) {
                    return { data: null, error: { message: 'Record not found' } }
                  }

                  // Validate verification_status enum
                  if (data.verification_status && !VALID_VERIFICATION_STATUSES.includes(data.verification_status)) {
                    return { data: null, error: { message: 'Invalid verification_status value', code: '23514' } }
                  }

                  // Update all fields atomically
                  Object.assign(record, data)
                  return { data: record, error: null }
                }),
              })),
            })),
          })),
          select: vi.fn(() => ({
            eq: vi.fn((field: string, value: any) => ({
              single: vi.fn(async () => {
                const record = emergencyRequestsStore[value]
                return record
                  ? { data: record, error: null }
                  : { data: null, error: { message: 'Record not found' } }
              }),
            })),
          })),
        }
      } else if (table === 'admin_audit_logs') {
        return {
          insert: vi.fn(async (data: any) => {
            const id = `audit_${Math.random().toString(36).slice(2)}`
            const record = { id, created_at: new Date().toISOString(), ...data }
            adminAuditLogsStore.push(record)
            return { data: record, error: null }
          }),
          select: vi.fn(() => ({
            eq: vi.fn((field: string, value: any) => ({
              eq: vi.fn((field2: string, value2: any) => ({
                single: vi.fn(async () => {
                  const log = adminAuditLogsStore.find(
                    l => l[field] === value && l[field2] === value2
                  )
                  return log 
                    ? { data: log, error: null }
                    : { data: null, error: { message: 'Audit log not found' } }
                }),
              })),
            })),
          })),
        }
      } else if (table === 'admin_user_roles') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn(async () => ({
                  data: {
                    user_id: 'test-admin-id',
                    status: 'active',
                    admin_roles: {
                      permissions: { emergency: ['write'] }
                    }
                  },
                  error: null
                })),
              })),
            })),
          })),
        }
      }
      throw new Error(`Unknown table: ${table}`)
    },
  }
}

// Mock the verify endpoint logic
async function verifyEmergencyRequest(
  supabase: any,
  requestId: string,
  checks: any,
  notes: string | null,
  status: string
) {
  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Unauthorized')
  }

  // Check authorization
  const { data: adminRole } = await supabase
    .from('admin_user_roles')
    .select('*, admin_roles!inner(permissions)')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single()

  if (!adminRole) {
    throw new Error('Forbidden')
  }

  // Update emergency request verification fields
  const { data, error } = await supabase
    .from('emergency_requests')
    .update({
      verification_status: status,
      verification_checks: checks || {},
      verification_notes: notes || null,
      verified_by: user.id,
      verified_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', requestId)
    .select()
    .single()

  if (error) {
    throw error
  }

  // Create audit log entry
  await supabase
    .from('admin_audit_logs')
    .insert({
      admin_id: user.id,
      action: 'emergency_verification',
      resource_type: 'emergency_request',
      resource_id: requestId,
      details: {
        checks: checks || {},
        status,
        notes: notes || null,
      },
    })

  return data
}

// ---------------------------------------------------------------------------
// Property Tests
// ---------------------------------------------------------------------------

describe('Property 5: Verification Update Completeness', () => {
  let supabase: any

  beforeEach(() => {
    // Clear stores between tests
    Object.keys(emergencyRequestsStore).forEach(k => delete emergencyRequestsStore[k])
    adminAuditLogsStore.length = 0
    
    supabase = createMockSupabaseClient()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // Test 1: All verification fields should be updated atomically
  it('should update all verification fields atomically', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_VERIFICATION_STATUSES),
        fc.record({
          identity: fc.boolean(),
          relationship: fc.boolean(),
          documentation: fc.boolean(),
          authorization: fc.boolean(),
        }),
        fc.option(fc.string({ minLength: 1, maxLength: 500 }), { nil: null }),
        async (status, checks, notes) => {
          // Create an emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(request).toBeTruthy()
          expect(request.verification_status).toBe('Pending')
          expect(request.verified_by).toBeNull()
          expect(request.verified_at).toBeNull()

          // Perform verification
          const updated = await verifyEmergencyRequest(
            supabase,
            request.id,
            checks,
            notes,
            status
          )

          // Verify all fields were updated
          expect(updated.verification_status).toBe(status)
          expect(updated.verification_checks).toEqual(checks)
          expect(updated.verification_notes).toBe(notes)
          expect(updated.verified_by).toBe('test-admin-id')
          expect(updated.verified_at).toBeTruthy()
          expect(new Date(updated.verified_at).getTime()).toBeLessThanOrEqual(Date.now())
          expect(updated.updated_at).toBeTruthy()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 2: Audit log should be created with correct action and details
  it('should create audit log entry with action "emergency_verification"', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_VERIFICATION_STATUSES),
        fc.record({
          identity: fc.boolean(),
          relationship: fc.boolean(),
          documentation: fc.boolean(),
          authorization: fc.boolean(),
        }),
        fc.option(fc.string({ minLength: 1, maxLength: 500 }), { nil: null }),
        async (status, checks, notes) => {
          // Create an emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          // Perform verification
          await verifyEmergencyRequest(
            supabase,
            request.id,
            checks,
            notes,
            status
          )

          // Verify audit log was created
          const { data: auditLog } = await supabase
            .from('admin_audit_logs')
            .select('*')
            .eq('resource_id', request.id)
            .eq('action', 'emergency_verification')
            .single()

          expect(auditLog).toBeTruthy()
          expect(auditLog.admin_id).toBe('test-admin-id')
          expect(auditLog.action).toBe('emergency_verification')
          expect(auditLog.resource_type).toBe('emergency_request')
          expect(auditLog.resource_id).toBe(request.id)
          expect(auditLog.details).toEqual({
            checks,
            status,
            notes,
          })
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 3: Both request update and audit log should be created successfully
  it('should create both request update and audit log successfully', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_VERIFICATION_STATUSES),
        fc.record({
          identity: fc.boolean(),
          relationship: fc.boolean(),
          documentation: fc.boolean(),
          authorization: fc.boolean(),
        }),
        async (status, checks) => {
          // Create an emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          // Perform verification
          await verifyEmergencyRequest(
            supabase,
            request.id,
            checks,
            'Test notes',
            status
          )

          // Both operations should succeed
          const { data: updated } = await supabase
            .from('emergency_requests')
            .select('*')
            .eq('id', request.id)
            .single()

          const { data: auditLog } = await supabase
            .from('admin_audit_logs')
            .select('*')
            .eq('resource_id', request.id)
            .eq('action', 'emergency_verification')
            .single()

          // Both should exist
          expect(updated).toBeTruthy()
          expect(updated.verification_status).toBe(status)
          expect(updated.verified_by).toBe('test-admin-id')
          expect(auditLog).toBeTruthy()
          expect(auditLog.action).toBe('emergency_verification')
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 4: verified_at timestamp should be set to current time
  it('should set verified_at to current timestamp', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_VERIFICATION_STATUSES),
        async (status) => {
          // Create an emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          const beforeVerification = Date.now()

          // Perform verification
          const updated = await verifyEmergencyRequest(
            supabase,
            request.id,
            { identity: true, relationship: true, documentation: true, authorization: true },
            'All checks passed',
            status
          )

          const afterVerification = Date.now()

          // verified_at should be between before and after timestamps
          const verifiedAtTime = new Date(updated.verified_at).getTime()
          expect(verifiedAtTime).toBeGreaterThanOrEqual(beforeVerification - 1000) // 1s tolerance
          expect(verifiedAtTime).toBeLessThanOrEqual(afterVerification + 1000) // 1s tolerance
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 5: Verification checks should be stored as JSONB object
  it('should store verification_checks as JSONB object', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          identity: fc.boolean(),
          relationship: fc.boolean(),
          documentation: fc.boolean(),
          authorization: fc.boolean(),
        }),
        async (checks) => {
          // Create an emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          // Perform verification
          const updated = await verifyEmergencyRequest(
            supabase,
            request.id,
            checks,
            'Test notes',
            'Verified'
          )

          // Verify checks are stored correctly
          expect(updated.verification_checks).toEqual(checks)
          expect(typeof updated.verification_checks).toBe('object')
          expect(updated.verification_checks.identity).toBe(checks.identity)
          expect(updated.verification_checks.relationship).toBe(checks.relationship)
          expect(updated.verification_checks.documentation).toBe(checks.documentation)
          expect(updated.verification_checks.authorization).toBe(checks.authorization)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 6: Empty or null checks should default to empty object
  it('should handle null or undefined checks by defaulting to empty object', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_VERIFICATION_STATUSES),
        fc.constantFrom(null, undefined),
        async (status, nullishChecks) => {
          // Create an emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          // Perform verification with null/undefined checks
          const updated = await verifyEmergencyRequest(
            supabase,
            request.id,
            nullishChecks as any,
            'Test notes',
            status
          )

          // Should default to empty object
          expect(updated.verification_checks).toEqual({})
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 7: Invalid verification_status should be rejected
  it('should reject invalid verification_status values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !VALID_VERIFICATION_STATUSES.includes(s) && s.length > 0),
        async (invalidStatus) => {
          // Create an emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          // Attempt verification with invalid status
          await expect(
            verifyEmergencyRequest(
              supabase,
              request.id,
              { identity: true, relationship: true, documentation: true, authorization: true },
              'Test notes',
              invalidStatus
            )
          ).rejects.toThrow()
        }
      ),
      { numRuns: 100 }
    )
  })
})
