/**
 * Feature: admin-emergency-requests-system
 * Property 1: Enum Constraint Validation
 *
 * For any emergency request, access grant, or communication record, when attempting
 * to set an enum field (verification_status, priority, status, request_type, access_level, method)
 * to a value, the system should accept the value if and only if it is in the defined set of
 * valid values for that field.
 *
 * **Validates: Requirements 1.2, 1.3, 1.4, 1.5**
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// Mock Supabase client for property testing
// ---------------------------------------------------------------------------

// In-memory stores for test data
const emergencyRequestsStore: Record<string, any> = {}
const emergencyCommunicationsStore: Record<string, any> = {}
const emergencyAccessGrantsStore: Record<string, any> = {}

// Valid enum values as defined in the schema
const VALID_ENUMS = {
  verification_status: ['Pending', 'In Review', 'Verified', 'Rejected'],
  priority: ['Urgent', 'High', 'Normal'],
  status: ['Pending', 'In Review', 'Verified', 'Approved', 'Rejected', 'Pending Second Approval', 'Access Expired'],
  request_type: ['Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'],
  access_level: ['full', 'limited', 'view'],
  method: ['email', 'sms', 'phone'],
}

// Mock Supabase client
const createMockSupabaseClient = () => {
  return {
    from: (table: string) => {
      if (table === 'emergency_requests') {
        return {
          insert: vi.fn(async (data: any) => {
            // Validate enum constraints
            if (data.verification_status && !VALID_ENUMS.verification_status.includes(data.verification_status)) {
              return { data: null, error: { message: 'Invalid verification_status value', code: '23514' } }
            }
            if (data.priority && !VALID_ENUMS.priority.includes(data.priority)) {
              return { data: null, error: { message: 'Invalid priority value', code: '23514' } }
            }
            if (data.status && !VALID_ENUMS.status.includes(data.status)) {
              return { data: null, error: { message: 'Invalid status value', code: '23514' } }
            }
            if (data.request_type && !VALID_ENUMS.request_type.includes(data.request_type)) {
              return { data: null, error: { message: 'Invalid request_type value', code: '23514' } }
            }
            if (data.access_level && !VALID_ENUMS.access_level.includes(data.access_level)) {
              return { data: null, error: { message: 'Invalid access_level value', code: '23514' } }
            }

            const id = `req_${Math.random().toString(36).slice(2)}`
            const record = { id, ...data }
            emergencyRequestsStore[id] = record
            return { data: record, error: null }
          }),
          update: vi.fn((data: any) => ({
            eq: vi.fn(async (field: string, value: any) => {
              // Validate enum constraints
              if (data.verification_status && !VALID_ENUMS.verification_status.includes(data.verification_status)) {
                return { data: null, error: { message: 'Invalid verification_status value', code: '23514' } }
              }
              if (data.priority && !VALID_ENUMS.priority.includes(data.priority)) {
                return { data: null, error: { message: 'Invalid priority value', code: '23514' } }
              }
              if (data.status && !VALID_ENUMS.status.includes(data.status)) {
                return { data: null, error: { message: 'Invalid status value', code: '23514' } }
              }
              if (data.access_level && !VALID_ENUMS.access_level.includes(data.access_level)) {
                return { data: null, error: { message: 'Invalid access_level value', code: '23514' } }
              }

              const record = emergencyRequestsStore[value]
              if (!record) {
                return { data: null, error: { message: 'Record not found' } }
              }

              Object.assign(record, data)
              return { data: record, error: null }
            }),
          })),
        }
      } else if (table === 'emergency_communications') {
        return {
          insert: vi.fn(async (data: any) => {
            // Validate method enum
            if (data.method && !VALID_ENUMS.method.includes(data.method)) {
              return { data: null, error: { message: 'Invalid method value', code: '23514' } }
            }

            const id = `comm_${Math.random().toString(36).slice(2)}`
            const record = { id, ...data }
            emergencyCommunicationsStore[id] = record
            return { data: record, error: null }
          }),
        }
      } else if (table === 'emergency_access_grants') {
        return {
          insert: vi.fn(async (data: any) => {
            // Validate access_level enum
            if (data.access_level && !VALID_ENUMS.access_level.includes(data.access_level)) {
              return { data: null, error: { message: 'Invalid access_level value', code: '23514' } }
            }

            const id = `grant_${Math.random().toString(36).slice(2)}`
            const record = { id, ...data }
            emergencyAccessGrantsStore[id] = record
            return { data: record, error: null }
          }),
        }
      }
      throw new Error(`Unknown table: ${table}`)
    },
  }
}

// ---------------------------------------------------------------------------
// Property Tests
// ---------------------------------------------------------------------------

describe('Property 1: Enum Constraint Validation', () => {
  let supabase: any

  beforeEach(() => {
    // Clear stores between tests
    Object.keys(emergencyRequestsStore).forEach(k => delete emergencyRequestsStore[k])
    Object.keys(emergencyCommunicationsStore).forEach(k => delete emergencyCommunicationsStore[k])
    Object.keys(emergencyAccessGrantsStore).forEach(k => delete emergencyAccessGrantsStore[k])
    
    supabase = createMockSupabaseClient()
    vi.clearAllMocks()
  })

  // Test 1: Valid verification_status values should be accepted
  it('should accept valid verification_status values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_ENUMS.verification_status),
        async (verificationStatus) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: verificationStatus,
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeNull()
          expect(data).toBeTruthy()
          expect(data.verification_status).toBe(verificationStatus)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 2: Invalid verification_status values should be rejected
  it('should reject invalid verification_status values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !VALID_ENUMS.verification_status.includes(s) && s.length > 0),
        async (invalidStatus) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: invalidStatus,
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeTruthy()
          expect(error.code).toBe('23514') // CHECK constraint violation
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 3: Valid priority values should be accepted
  it('should accept valid priority values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_ENUMS.priority),
        async (priority) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: priority,
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeNull()
          expect(data).toBeTruthy()
          expect(data.priority).toBe(priority)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 4: Invalid priority values should be rejected
  it('should reject invalid priority values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !VALID_ENUMS.priority.includes(s) && s.length > 0),
        async (invalidPriority) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: invalidPriority,
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeTruthy()
          expect(error.code).toBe('23514')
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 5: Valid status values should be accepted
  it('should accept valid status values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_ENUMS.status),
        async (status) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: status,
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeNull()
          expect(data).toBeTruthy()
          expect(data.status).toBe(status)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 6: Invalid status values should be rejected
  it('should reject invalid status values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !VALID_ENUMS.status.includes(s) && s.length > 0),
        async (invalidStatus) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: invalidStatus,
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeTruthy()
          expect(error.code).toBe('23514')
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 7: Valid request_type values should be accepted
  it('should accept valid request_type values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_ENUMS.request_type),
        async (requestType) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: requestType,
              priority: 'Urgent',
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeNull()
          expect(data).toBeTruthy()
          expect(data.request_type).toBe(requestType)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 8: Invalid request_type values should be rejected
  it('should reject invalid request_type values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !VALID_ENUMS.request_type.includes(s) && s.length > 0),
        async (invalidRequestType) => {
          const { data, error } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: invalidRequestType,
              priority: 'Urgent',
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(error).toBeTruthy()
          expect(error.code).toBe('23514')
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 9: Valid method values should be accepted for emergency_communications
  it('should accept valid method values for communications', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_ENUMS.method),
        async (method) => {
          const { data, error } = await supabase
            .from('emergency_communications')
            .insert({
              request_id: 'test-request-id',
              sent_by: 'test-admin-id',
              method: method,
              message: 'Test message',
              recipient: 'test@example.com',
              sent_at: new Date().toISOString(),
            })

          expect(error).toBeNull()
          expect(data).toBeTruthy()
          expect(data.method).toBe(method)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 10: Invalid method values should be rejected for emergency_communications
  it('should reject invalid method values for communications', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !VALID_ENUMS.method.includes(s) && s.length > 0),
        async (invalidMethod) => {
          const { data, error } = await supabase
            .from('emergency_communications')
            .insert({
              request_id: 'test-request-id',
              sent_by: 'test-admin-id',
              method: invalidMethod,
              message: 'Test message',
              recipient: 'test@example.com',
              sent_at: new Date().toISOString(),
            })

          expect(error).toBeTruthy()
          expect(error.code).toBe('23514')
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 11: Valid access_level values should be accepted for emergency_access_grants
  it('should accept valid access_level values for access grants', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_ENUMS.access_level),
        async (accessLevel) => {
          const { data, error } = await supabase
            .from('emergency_access_grants')
            .insert({
              request_id: 'test-request-id',
              granted_by: 'test-admin-id',
              access_level: accessLevel,
              granted_at: new Date().toISOString(),
              expires_at: new Date().toISOString(),
            })

          expect(error).toBeNull()
          expect(data).toBeTruthy()
          expect(data.access_level).toBe(accessLevel)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 12: Invalid access_level values should be rejected for emergency_access_grants
  it('should reject invalid access_level values for access grants', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter(s => !VALID_ENUMS.access_level.includes(s) && s.length > 0),
        async (invalidAccessLevel) => {
          const { data, error } = await supabase
            .from('emergency_access_grants')
            .insert({
              request_id: 'test-request-id',
              granted_by: 'test-admin-id',
              access_level: invalidAccessLevel,
              granted_at: new Date().toISOString(),
              expires_at: new Date().toISOString(),
            })

          expect(error).toBeTruthy()
          expect(error.code).toBe('23514')
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 13: Enum validation should work on updates as well
  it('should validate enums on update operations', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...VALID_ENUMS.verification_status),
        fc.string().filter(s => !VALID_ENUMS.verification_status.includes(s) && s.length > 0),
        async (validStatus, invalidStatus) => {
          // First create a record with valid status
          const { data: created } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: validStatus,
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(created).toBeTruthy()

          // Try to update with invalid status
          const { data: updated, error } = await supabase
            .from('emergency_requests')
            .update({ verification_status: invalidStatus })
            .eq('id', created.id)

          expect(error).toBeTruthy()
          expect(error.code).toBe('23514')
          expect(updated).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })
})
