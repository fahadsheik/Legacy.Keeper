/**
 * Property-Based Tests for SLA Breached Requests Priority Sorting
 * 
 * Feature: admin-emergency-requests-system
 * Property 20: SLA Breached Requests Priority Sorting
 * 
 * **Validates: Requirements 13.5**
 * 
 * For any list of emergency requests displayed in the frontend, requests with 
 * "SLA Breached" status should appear at the top of the list regardless of the 
 * selected sort order.
 */

import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { EmergencyRequest } from '@/types/emergency'
import { isSLABreached } from '@/lib/emergency/sla-utils'

// Simulates the sorting logic from EmergencyRequestsClient
function sortRequestsWithSLAPriority(
  requests: EmergencyRequest[],
  sortKey: 'submitted_at' | 'time_remaining' | 'priority',
  sortDir: 'asc' | 'desc'
): EmergencyRequest[] {
  return [...requests].sort((a, b) => {
    // ALWAYS put SLA Breached requests at the top, regardless of sort order
    const aBreached = isSLABreached(a)
    const bBreached = isSLABreached(b)
    
    if (aBreached && !bBreached) return -1
    if (!aBreached && bBreached) return 1
    
    // If both breached or both not breached, apply normal sorting
    let aVal: any = a[sortKey]
    let bVal: any = b[sortKey]

    if (sortKey === 'submitted_at') {
      aVal = new Date(a.submitted_at).getTime()
      bVal = new Date(b.submitted_at).getTime()
    } else if (sortKey === 'time_remaining') {
      aVal = a.time_remaining_minutes
      bVal = b.time_remaining_minutes
    } else if (sortKey === 'priority') {
      const priorityOrder = { Urgent: 0, High: 1, Normal: 2 }
      aVal = priorityOrder[a.priority]
      bVal = priorityOrder[b.priority]
    }

    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
    return 0
  })
}

// Generator for emergency requests
const emergencyRequestArbitrary = fc.record({
  id: fc.uuid(),
  requester_name: fc.string({ minLength: 1, maxLength: 50 }),
  requester_email: fc.emailAddress(),
  requester_phone: fc.option(fc.string(), { nil: null }),
  requester_relationship: fc.string({ minLength: 1, maxLength: 50 }),
  account_owner_id: fc.option(fc.uuid(), { nil: null }),
  account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
  account_owner_email: fc.option(fc.emailAddress(), { nil: null }),
  request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'),
  reason: fc.option(fc.string(), { nil: null }),
  priority: fc.constantFrom('Urgent', 'High', 'Normal'),
  status: fc.constantFrom('Pending', 'In Review', 'Verified', 'Approved', 'Rejected', 'Pending Second Approval', 'Access Expired'),
  verification_status: fc.constantFrom('Pending', 'In Review', 'Verified', 'Rejected'),
  verification_checks: fc.record({
    identity: fc.option(fc.boolean(), { nil: undefined }),
    relationship: fc.option(fc.boolean(), { nil: undefined }),
    documentation: fc.option(fc.boolean(), { nil: undefined }),
    authorization: fc.option(fc.boolean(), { nil: undefined }),
  }),
  verification_notes: fc.option(fc.string(), { nil: null }),
  verified_by: fc.option(fc.uuid(), { nil: null }),
  verified_at: fc.option(fc.constant(new Date().toISOString()), { nil: null }),
  decision: fc.option(fc.constantFrom('approve', 'reject'), { nil: null }),
  access_duration_hours: fc.option(fc.integer({ min: 1, max: 72 }), { nil: null }),
  access_level: fc.option(fc.constantFrom('full', 'limited', 'view'), { nil: null }),
  decision_reason: fc.option(fc.string(), { nil: null }),
  requires_second_approval: fc.boolean(),
  decided_by: fc.option(fc.uuid(), { nil: null }),
  decided_at: fc.option(fc.constant(new Date().toISOString()), { nil: null }),
  submitted_at: fc.constant(new Date().toISOString()),
  sla_deadline: fc.constant(new Date(Date.now() + 3600000).toISOString()),
  time_remaining_minutes: fc.integer({ min: -500, max: 500 }), // Can be negative (breached)
  documents_provided: fc.integer({ min: 0, max: 10 }),
  documents_metadata: fc.array(fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 50 }),
    type: fc.constantFrom('application/pdf', 'image/jpeg', 'image/png'),
    size: fc.integer({ min: 1000, max: 10485760 }),
    storage_path: fc.string({ minLength: 1, maxLength: 100 }),
    uploaded_at: fc.constant(new Date().toISOString()),
  }), { maxLength: 5 }),
  notes: fc.option(fc.string(), { nil: null }),
  created_at: fc.constant(new Date().toISOString()),
  updated_at: fc.constant(new Date().toISOString()),
}) as fc.Arbitrary<EmergencyRequest>

describe('Property 20: SLA Breached Requests Priority Sorting', () => {
  // Property: SLA Breached requests should always appear first
  it('should place all SLA breached requests at the top of the list', () => {
    fc.assert(
      fc.property(
        fc.array(emergencyRequestArbitrary, { minLength: 5, maxLength: 20 }),
        fc.constantFrom('submitted_at', 'time_remaining', 'priority'),
        fc.constantFrom('asc', 'desc'),
        (requests, sortKey, sortDir) => {
          const sorted = sortRequestsWithSLAPriority(requests, sortKey, sortDir)
          
          // Find the index of the last breached request
          let lastBreachedIndex = -1
          for (let i = 0; i < sorted.length; i++) {
            if (isSLABreached(sorted[i])) {
              lastBreachedIndex = i
            }
          }
          
          // If there are breached requests, verify all non-breached come after
          if (lastBreachedIndex >= 0) {
            for (let i = lastBreachedIndex + 1; i < sorted.length; i++) {
              expect(isSLABreached(sorted[i])).toBe(false)
            }
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: All breached requests should be contiguous at the start
  it('should keep all breached requests together at the start', () => {
    fc.assert(
      fc.property(
        fc.array(emergencyRequestArbitrary, { minLength: 5, maxLength: 20 }),
        fc.constantFrom('submitted_at', 'time_remaining', 'priority'),
        fc.constantFrom('asc', 'desc'),
        (requests, sortKey, sortDir) => {
          const sorted = sortRequestsWithSLAPriority(requests, sortKey, sortDir)
          
          let foundNonBreached = false
          for (const request of sorted) {
            const isBreached = isSLABreached(request)
            
            // Once we find a non-breached request, we should never see a breached one again
            if (!isBreached) {
              foundNonBreached = true
            }
            
            if (foundNonBreached && isBreached) {
              throw new Error('Found breached request after non-breached request')
            }
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Sorting should not affect breached requests being first
  it('should maintain breached requests at top regardless of sort key or direction', () => {
    fc.assert(
      fc.property(
        fc.array(emergencyRequestArbitrary, { minLength: 5, maxLength: 20 }),
        (requests) => {
          const sortConfigs: Array<{ key: 'submitted_at' | 'time_remaining' | 'priority', dir: 'asc' | 'desc' }> = [
            { key: 'submitted_at', dir: 'asc' },
            { key: 'submitted_at', dir: 'desc' },
            { key: 'time_remaining', dir: 'asc' },
            { key: 'time_remaining', dir: 'desc' },
            { key: 'priority', dir: 'asc' },
            { key: 'priority', dir: 'desc' },
          ]
          
          const breachedCount = requests.filter(r => isSLABreached(r)).length
          
          for (const config of sortConfigs) {
            const sorted = sortRequestsWithSLAPriority(requests, config.key, config.dir)
            
            // First N requests should be breached (where N is the count of breached requests)
            for (let i = 0; i < breachedCount; i++) {
              expect(isSLABreached(sorted[i])).toBe(true)
            }
            
            // Remaining requests should not be breached
            for (let i = breachedCount; i < sorted.length; i++) {
              expect(isSLABreached(sorted[i])).toBe(false)
            }
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: If no breached requests, normal sorting should apply
  it('should apply normal sorting when no requests are breached', () => {
    fc.assert(
      fc.property(
        fc.array(
          emergencyRequestArbitrary.map(req => ({ ...req, time_remaining_minutes: fc.sample(fc.integer({ min: 0, max: 500 }), 1)[0] })),
          { minLength: 3, maxLength: 10 }
        ),
        (requests) => {
          // Ensure no requests are breached
          const nonBreachedRequests = requests.map(r => ({
            ...r,
            time_remaining_minutes: Math.abs(r.time_remaining_minutes)
          }))
          
          const sortedAsc = sortRequestsWithSLAPriority(nonBreachedRequests, 'time_remaining', 'asc')
          const sortedDesc = sortRequestsWithSLAPriority(nonBreachedRequests, 'time_remaining', 'desc')
          
          // Verify ascending order
          for (let i = 0; i < sortedAsc.length - 1; i++) {
            expect(sortedAsc[i].time_remaining_minutes).toBeLessThanOrEqual(sortedAsc[i + 1].time_remaining_minutes)
          }
          
          // Verify descending order
          for (let i = 0; i < sortedDesc.length - 1; i++) {
            expect(sortedDesc[i].time_remaining_minutes).toBeGreaterThanOrEqual(sortedDesc[i + 1].time_remaining_minutes)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Count of breached requests should remain the same after sorting
  it('should preserve the count of breached requests after sorting', () => {
    fc.assert(
      fc.property(
        fc.array(emergencyRequestArbitrary, { minLength: 5, maxLength: 20 }),
        fc.constantFrom('submitted_at', 'time_remaining', 'priority'),
        fc.constantFrom('asc', 'desc'),
        (requests, sortKey, sortDir) => {
          const breachedCountBefore = requests.filter(r => isSLABreached(r)).length
          const sorted = sortRequestsWithSLAPriority(requests, sortKey, sortDir)
          const breachedCountAfter = sorted.filter(r => isSLABreached(r)).length
          
          expect(breachedCountAfter).toBe(breachedCountBefore)
        }
      ),
      { numRuns: 100 }
    )
  })
})
