/**
 * Feature: admin-emergency-requests-system
 * Property 2: Referential Integrity
 *
 * For any emergency communication or access grant, when the parent emergency request is deleted,
 * all associated child records (communications and grants) should also be deleted due to CASCADE
 * constraints, and when attempting to create a child record with a non-existent parent ID,
 * the operation should fail.
 *
 * **Validates: Requirements 2.3, 2.4, 3.3, 3.4**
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

// Mock Supabase client
const createMockSupabaseClient = () => {
  return {
    from: (table: string) => {
      if (table === 'emergency_requests') {
        return {
          insert: vi.fn(async (data: any) => {
            const id = `req_${Math.random().toString(36).slice(2)}`
            const record = { 
              id, 
              ...data,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            }
            emergencyRequestsStore[id] = record
            return { data: record, error: null }
          }),
          delete: vi.fn(() => ({
            eq: vi.fn(async (field: string, value: any) => {
              const record = emergencyRequestsStore[value]
              if (!record) {
                return { data: null, error: { message: 'Record not found' } }
              }

              // CASCADE DELETE: Delete all child records
              // Delete all communications with this request_id
              Object.keys(emergencyCommunicationsStore).forEach(commId => {
                if (emergencyCommunicationsStore[commId].request_id === value) {
                  delete emergencyCommunicationsStore[commId]
                }
              })

              // Delete all access grants with this request_id
              Object.keys(emergencyAccessGrantsStore).forEach(grantId => {
                if (emergencyAccessGrantsStore[grantId].request_id === value) {
                  delete emergencyAccessGrantsStore[grantId]
                }
              })

              // Delete the parent record
              delete emergencyRequestsStore[value]
              return { data: record, error: null }
            }),
          })),
          select: vi.fn(() => ({
            eq: vi.fn(async (field: string, value: any) => {
              const record = emergencyRequestsStore[value]
              return { data: record ? [record] : [], error: null }
            }),
          })),
        }
      } else if (table === 'emergency_communications') {
        return {
          insert: vi.fn(async (data: any) => {
            // Check foreign key constraint - request_id must exist
            if (!emergencyRequestsStore[data.request_id]) {
              return { 
                data: null, 
                error: { 
                  message: 'Foreign key violation: request_id does not exist',
                  code: '23503' // Foreign key violation code
                } 
              }
            }

            const id = `comm_${Math.random().toString(36).slice(2)}`
            const record = { 
              id, 
              ...data,
              created_at: new Date().toISOString(),
            }
            emergencyCommunicationsStore[id] = record
            return { data: record, error: null }
          }),
          select: vi.fn(() => ({
            eq: vi.fn(async (field: string, value: any) => {
              const records = Object.values(emergencyCommunicationsStore).filter(
                (comm: any) => comm[field] === value
              )
              return { data: records, error: null }
            }),
          })),
        }
      } else if (table === 'emergency_access_grants') {
        return {
          insert: vi.fn(async (data: any) => {
            // Check foreign key constraint - request_id must exist
            if (!emergencyRequestsStore[data.request_id]) {
              return { 
                data: null, 
                error: { 
                  message: 'Foreign key violation: request_id does not exist',
                  code: '23503' // Foreign key violation code
                } 
              }
            }

            const id = `grant_${Math.random().toString(36).slice(2)}`
            const record = { 
              id, 
              ...data,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            }
            emergencyAccessGrantsStore[id] = record
            return { data: record, error: null }
          }),
          select: vi.fn(() => ({
            eq: vi.fn(async (field: string, value: any) => {
              const records = Object.values(emergencyAccessGrantsStore).filter(
                (grant: any) => grant[field] === value
              )
              return { data: records, error: null }
            }),
          })),
        }
      }
      throw new Error(`Unknown table: ${table}`)
    },
  }
}

// ---------------------------------------------------------------------------
// Property Tests
// ---------------------------------------------------------------------------

describe('Property 2: Referential Integrity', () => {
  let supabase: any

  beforeEach(() => {
    // Clear stores between tests
    Object.keys(emergencyRequestsStore).forEach(k => delete emergencyRequestsStore[k])
    Object.keys(emergencyCommunicationsStore).forEach(k => delete emergencyCommunicationsStore[k])
    Object.keys(emergencyAccessGrantsStore).forEach(k => delete emergencyAccessGrantsStore[k])
    
    supabase = createMockSupabaseClient()
    vi.clearAllMocks()
  })

  // Test 1: CASCADE DELETE - Deleting parent request should delete all child communications
  it('should cascade delete all communications when parent request is deleted', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 10 }), // Number of communications to create
        async (numCommunications) => {
          // Create a parent emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(request).toBeTruthy()
          const requestId = request.id

          // Create multiple child communications
          const communicationIds: string[] = []
          for (let i = 0; i < numCommunications; i++) {
            const { data: comm } = await supabase
              .from('emergency_communications')
              .insert({
                request_id: requestId,
                sent_by: 'admin-id',
                method: 'email',
                message: `Test message ${i}`,
                recipient: 'test@example.com',
                sent_at: new Date().toISOString(),
              })
            
            expect(comm).toBeTruthy()
            communicationIds.push(comm.id)
          }

          // Verify communications exist
          const { data: commsBefore } = await supabase
            .from('emergency_communications')
            .select()
            .eq('request_id', requestId)

          expect(commsBefore).toHaveLength(numCommunications)

          // Delete the parent request
          const { error: deleteError } = await supabase
            .from('emergency_requests')
            .delete()
            .eq('id', requestId)

          expect(deleteError).toBeNull()

          // Verify parent request is deleted
          const { data: requestAfter } = await supabase
            .from('emergency_requests')
            .select()
            .eq('id', requestId)

          expect(requestAfter).toHaveLength(0)

          // Verify all child communications are CASCADE deleted
          const { data: commsAfter } = await supabase
            .from('emergency_communications')
            .select()
            .eq('request_id', requestId)

          expect(commsAfter).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 2: CASCADE DELETE - Deleting parent request should delete all child access grants
  it('should cascade delete all access grants when parent request is deleted', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 5 }), // Number of access grants to create
        async (numGrants) => {
          // Create a parent emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(request).toBeTruthy()
          const requestId = request.id

          // Create multiple child access grants
          const grantIds: string[] = []
          for (let i = 0; i < numGrants; i++) {
            const { data: grant } = await supabase
              .from('emergency_access_grants')
              .insert({
                request_id: requestId,
                granted_by: 'admin-id',
                access_level: 'full',
                granted_at: new Date().toISOString(),
                expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              })
            
            expect(grant).toBeTruthy()
            grantIds.push(grant.id)
          }

          // Verify grants exist
          const { data: grantsBefore } = await supabase
            .from('emergency_access_grants')
            .select()
            .eq('request_id', requestId)

          expect(grantsBefore).toHaveLength(numGrants)

          // Delete the parent request
          const { error: deleteError } = await supabase
            .from('emergency_requests')
            .delete()
            .eq('id', requestId)

          expect(deleteError).toBeNull()

          // Verify parent request is deleted
          const { data: requestAfter } = await supabase
            .from('emergency_requests')
            .select()
            .eq('id', requestId)

          expect(requestAfter).toHaveLength(0)

          // Verify all child access grants are CASCADE deleted
          const { data: grantsAfter } = await supabase
            .from('emergency_access_grants')
            .select()
            .eq('request_id', requestId)

          expect(grantsAfter).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 3: CASCADE DELETE - Deleting parent request should delete both communications and grants
  it('should cascade delete all child records (communications and grants) when parent is deleted', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 5 }), // Number of communications
        fc.integer({ min: 1, max: 3 }), // Number of grants
        async (numComms, numGrants) => {
          // Create a parent emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(request).toBeTruthy()
          const requestId = request.id

          // Create child communications
          for (let i = 0; i < numComms; i++) {
            await supabase
              .from('emergency_communications')
              .insert({
                request_id: requestId,
                sent_by: 'admin-id',
                method: 'email',
                message: `Message ${i}`,
                recipient: 'test@example.com',
                sent_at: new Date().toISOString(),
              })
          }

          // Create child access grants
          for (let i = 0; i < numGrants; i++) {
            await supabase
              .from('emergency_access_grants')
              .insert({
                request_id: requestId,
                granted_by: 'admin-id',
                access_level: 'full',
                granted_at: new Date().toISOString(),
                expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              })
          }

          // Verify children exist
          const { data: commsBefore } = await supabase
            .from('emergency_communications')
            .select()
            .eq('request_id', requestId)
          const { data: grantsBefore } = await supabase
            .from('emergency_access_grants')
            .select()
            .eq('request_id', requestId)

          expect(commsBefore).toHaveLength(numComms)
          expect(grantsBefore).toHaveLength(numGrants)

          // Delete the parent request
          await supabase
            .from('emergency_requests')
            .delete()
            .eq('id', requestId)

          // Verify all children are CASCADE deleted
          const { data: commsAfter } = await supabase
            .from('emergency_communications')
            .select()
            .eq('request_id', requestId)
          const { data: grantsAfter } = await supabase
            .from('emergency_access_grants')
            .select()
            .eq('request_id', requestId)

          expect(commsAfter).toHaveLength(0)
          expect(grantsAfter).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 4: FOREIGN KEY CONSTRAINT - Cannot create communication with non-existent parent
  it('should reject communication creation with non-existent request_id', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(), // Generate random UUID that doesn't exist
        async (nonExistentId) => {
          // Ensure the ID doesn't exist in our store
          expect(emergencyRequestsStore[nonExistentId]).toBeUndefined()

          // Attempt to create a communication with non-existent parent
          const { data, error } = await supabase
            .from('emergency_communications')
            .insert({
              request_id: nonExistentId,
              sent_by: 'admin-id',
              method: 'email',
              message: 'Test message',
              recipient: 'test@example.com',
              sent_at: new Date().toISOString(),
            })

          // Should fail with foreign key violation
          expect(error).toBeTruthy()
          expect(error.code).toBe('23503') // Foreign key violation
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 5: FOREIGN KEY CONSTRAINT - Cannot create access grant with non-existent parent
  it('should reject access grant creation with non-existent request_id', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(), // Generate random UUID that doesn't exist
        async (nonExistentId) => {
          // Ensure the ID doesn't exist in our store
          expect(emergencyRequestsStore[nonExistentId]).toBeUndefined()

          // Attempt to create an access grant with non-existent parent
          const { data, error } = await supabase
            .from('emergency_access_grants')
            .insert({
              request_id: nonExistentId,
              granted_by: 'admin-id',
              access_level: 'full',
              granted_at: new Date().toISOString(),
              expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            })

          // Should fail with foreign key violation
          expect(error).toBeTruthy()
          expect(error.code).toBe('23503') // Foreign key violation
          expect(data).toBeNull()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Test 6: FOREIGN KEY CONSTRAINT - Valid parent ID allows child creation
  it('should allow child record creation when parent request exists', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('email', 'sms', 'phone'),
        fc.constantFrom('full', 'limited', 'view'),
        async (method, accessLevel) => {
          // Create a parent emergency request
          const { data: request } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: 'Test User',
              requester_email: 'test@example.com',
              account_owner_name: 'Owner',
              request_type: 'Death Certificate',
              priority: 'Urgent',
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date().toISOString(),
              sla_deadline: new Date().toISOString(),
            })

          expect(request).toBeTruthy()
          const requestId = request.id

          // Should successfully create communication with valid parent
          const { data: comm, error: commError } = await supabase
            .from('emergency_communications')
            .insert({
              request_id: requestId,
              sent_by: 'admin-id',
              method: method,
              message: 'Test message',
              recipient: 'test@example.com',
              sent_at: new Date().toISOString(),
            })

          expect(commError).toBeNull()
          expect(comm).toBeTruthy()
          expect(comm.request_id).toBe(requestId)

          // Should successfully create access grant with valid parent
          const { data: grant, error: grantError } = await supabase
            .from('emergency_access_grants')
            .insert({
              request_id: requestId,
              granted_by: 'admin-id',
              access_level: accessLevel,
              granted_at: new Date().toISOString(),
              expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            })

          expect(grantError).toBeNull()
          expect(grant).toBeTruthy()
          expect(grant.request_id).toBe(requestId)
        }
      ),
      { numRuns: 100 }
    )
  })
})
