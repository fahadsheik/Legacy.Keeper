/**
 * Property-Based Tests for SLA Status Classification
 * 
 * Feature: admin-emergency-requests-system
 * Property 19: SLA Status Classification
 * 
 * **Validates: Requirements 13.2, 13.3**
 * 
 * For any emergency request, when time_remaining_minutes < 15, the request should be 
 * classified as "SLA Critical", and when time_remaining_minutes < 0, the request should 
 * be classified as "SLA Breached".
 */

import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { classifySLAStatus, getRequestSLAStatus, isSLACritical, isSLABreached } from '@/lib/emergency/sla-utils'
import { EmergencyRequest } from '@/types/emergency'

describe('Property 19: SLA Status Classification', () => {
  // Property: Any request with time_remaining_minutes < 0 should be classified as "SLA Breached"
  it('should classify requests with negative time remaining as SLA Breached', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: -1 }), // Negative minutes
        (timeRemaining) => {
          const status = classifySLAStatus(timeRemaining)
          expect(status).toBe('SLA Breached')
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Any request with 0 <= time_remaining_minutes < 15 should be classified as "SLA Critical"
  it('should classify requests with 0-14 minutes remaining as SLA Critical', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 14 }), // 0 to 14 minutes
        (timeRemaining) => {
          const status = classifySLAStatus(timeRemaining)
          expect(status).toBe('SLA Critical')
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Any request with time_remaining_minutes >= 15 should be classified as "Normal"
  it('should classify requests with 15+ minutes remaining as Normal', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 15, max: 10000 }), // 15+ minutes
        (timeRemaining) => {
          const status = classifySLAStatus(timeRemaining)
          expect(status).toBe('Normal')
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: isSLABreached should return true only for negative time remaining
  it('should correctly identify breached requests', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: 1000 }),
        (timeRemaining) => {
          const mockRequest = {
            time_remaining_minutes: timeRemaining,
          } as EmergencyRequest

          const isBreached = isSLABreached(mockRequest)
          expect(isBreached).toBe(timeRemaining < 0)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: isSLACritical should return true only for 0 <= time < 15
  it('should correctly identify critical requests', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 1000 }),
        (timeRemaining) => {
          const mockRequest = {
            time_remaining_minutes: timeRemaining,
          } as EmergencyRequest

          const isCritical = isSLACritical(mockRequest)
          expect(isCritical).toBe(timeRemaining >= 0 && timeRemaining < 15)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: getRequestSLAStatus should be consistent with classifySLAStatus
  it('should return consistent status for any request', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: 10000 }),
        (timeRemaining) => {
          const mockRequest = {
            time_remaining_minutes: timeRemaining,
          } as EmergencyRequest

          const statusFromRequest = getRequestSLAStatus(mockRequest)
          const statusFromMinutes = classifySLAStatus(timeRemaining)
          
          expect(statusFromRequest).toBe(statusFromMinutes)
        }
      ),
      { numRuns: 100 }
    )
  })

  // Property: Classification boundaries should be exact
  it('should have exact boundaries at 0 and 15 minutes', () => {
    // Test boundary at 0
    expect(classifySLAStatus(-1)).toBe('SLA Breached')
    expect(classifySLAStatus(0)).toBe('SLA Critical')
    
    // Test boundary at 15
    expect(classifySLAStatus(14)).toBe('SLA Critical')
    expect(classifySLAStatus(15)).toBe('Normal')
  })

  // Property: Status should be deterministic for the same input
  it('should return the same status for the same time remaining value', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: 10000 }),
        (timeRemaining) => {
          const status1 = classifySLAStatus(timeRemaining)
          const status2 = classifySLAStatus(timeRemaining)
          const status3 = classifySLAStatus(timeRemaining)
          
          expect(status1).toBe(status2)
          expect(status2).toBe(status3)
        }
      ),
      { numRuns: 100 }
    )
  })
})
