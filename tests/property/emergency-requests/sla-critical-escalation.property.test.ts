/**
 * Property-Based Tests for SLA Critical Escalation
 * 
 * Feature: admin-emergency-requests-system
 * Property 21: SLA Critical Escalation
 * 
 * **Validates: Requirements 13.6**
 * 
 * For any emergency request that becomes SLA Critical (time_remaining_minutes < 15), 
 * the system should send an escalation notification to senior admins.
 */

import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { shouldSendEscalation } from '@/lib/emergency/sla-escalation'
import { EmergencyRequest } from '@/types/emergency'

describe('Property 21: SLA Critical Escalation', () => {
  // Property: shouldSendEscalation returns true only when crossing the 15-minute threshold
  it('should identify when escalation is needed based on time threshold', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 500 }), // current time remaining
        fc.option(fc.integer({ min: -100, max: 500 }), { nil: undefined }), // previous time remaining
        (currentTime, previousTime) => {
          const mockRequest = {
            time_remaining_minutes: currentTime,
          } as EmergencyRequest

          const shouldEscalate = shouldSendEscalation(mockRequest, previousTime)

          // If no previous time, should escalate if currently critical (0-14 minutes)
          if (previousTime === undefined) {
            expect(shouldEscalate).toBe(currentTime >= 0 && currentTime < 15)
          } else {
            // Should escalate only if crossed from >= 15 to < 15
            const crossedThreshold = previousTime >= 15 && currentTime >= 0 && currentTime < 15
            expect(shouldEscalate).toBe(crossedThreshold)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Escalation should not be sent for breached requests (negative time)
  it('should not send escalation for already breached requests', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -500, max: -1 }), // negative time (breached)
        (timeRemaining) => {
          const mockRequest = {
            time_remaining_minutes: timeRemaining,
          } as EmergencyRequest

          const shouldEscalate = shouldSendEscalation(mockRequest)
          expect(shouldEscalate).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Escalation should be sent for any request with 0-14 minutes remaining
  it('should send escalation for requests in critical range (0-14 minutes)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 14 }),
        (timeRemaining) => {
          const mockRequest = {
            time_remaining_minutes: timeRemaining,
          } as EmergencyRequest

          const shouldEscalate = shouldSendEscalation(mockRequest)
          expect(shouldEscalate).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Escalation should not be sent for requests with 15+ minutes remaining
  it('should not send escalation for requests with sufficient time remaining', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 15, max: 1000 }),
        (timeRemaining) => {
          const mockRequest = {
            time_remaining_minutes: timeRemaining,
          } as EmergencyRequest

          const shouldEscalate = shouldSendEscalation(mockRequest)
          expect(shouldEscalate).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Threshold crossing detection should be accurate
  it('should correctly detect threshold crossing from normal to critical', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 15, max: 100 }), // previous time (normal)
        fc.integer({ min: 0, max: 14 }), // current time (critical)
        (previousTime, currentTime) => {
          const mockRequest = {
            time_remaining_minutes: currentTime,
          } as EmergencyRequest

          const shouldEscalate = shouldSendEscalation(mockRequest, previousTime)
          expect(shouldEscalate).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Should not re-escalate if already critical
  it('should not send escalation if request was already critical', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 14 }), // previous time (already critical)
        fc.integer({ min: 0, max: 14 }), // current time (still critical)
        (previousTime, currentTime) => {
          const mockRequest = {
            time_remaining_minutes: currentTime,
          } as EmergencyRequest

          const shouldEscalate = shouldSendEscalation(mockRequest, previousTime)
          expect(shouldEscalate).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Boundary conditions at exactly 15 minutes
  it('should handle the 15-minute boundary correctly', () => {
    const mockRequest = {
      time_remaining_minutes: 15,
    } as EmergencyRequest

    // At exactly 15 minutes, should NOT be critical
    expect(shouldSendEscalation(mockRequest)).toBe(false)

    // Crossing from 15 to 14 should trigger escalation
    expect(shouldSendEscalation({ ...mockRequest, time_remaining_minutes: 14 }, 15)).toBe(true)

    // At 14 minutes without previous, should be critical
    expect(shouldSendEscalation({ ...mockRequest, time_remaining_minutes: 14 })).toBe(true)
  })

  // Property: Boundary conditions at exactly 0 minutes
  it('should handle the 0-minute boundary correctly', () => {
    const mockRequest = {
      time_remaining_minutes: 0,
    } as EmergencyRequest

    // At exactly 0 minutes, should be critical (not breached yet)
    expect(shouldSendEscalation(mockRequest)).toBe(true)

    // At -1 minutes, should be breached (not critical)
    expect(shouldSendEscalation({ ...mockRequest, time_remaining_minutes: -1 })).toBe(false)

    // Crossing from 1 to 0 should still trigger escalation
    expect(shouldSendEscalation(mockRequest, 1)).toBe(false) // Both are in critical range

    // Crossing from 15 to 0 should trigger escalation
    expect(shouldSendEscalation(mockRequest, 15)).toBe(true)
  })

  // Property: Deterministic behavior for same inputs
  it('should return consistent results for the same inputs', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 500 }),
        fc.option(fc.integer({ min: -100, max: 500 }), { nil: undefined }),
        (currentTime, previousTime) => {
          const mockRequest = {
            time_remaining_minutes: currentTime,
          } as EmergencyRequest

          const result1 = shouldSendEscalation(mockRequest, previousTime)
          const result2 = shouldSendEscalation(mockRequest, previousTime)
          const result3 = shouldSendEscalation(mockRequest, previousTime)

          expect(result1).toBe(result2)
          expect(result2).toBe(result3)
        }
      ),
      { numRuns: 100 }
    )
  })
})

