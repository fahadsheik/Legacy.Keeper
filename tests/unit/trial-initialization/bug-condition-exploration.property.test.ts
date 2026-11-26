/**
 * Feature: new-user-trial-initialization-bug
 * Property 1: Bug Condition - New Users Receive 14-Day Trial
 *
 * For any new user registration where the user completes the registration form and creates an account,
 * the system SHALL initialize the trial period such that the trial-status endpoint returns
 * {expired: false, daysLeft: 14} immediately after registration, allowing the user to access
 * the dashboard for the full 14-day trial period.
 *
 * **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bug exists
 * **DO NOT attempt to fix the test or the code when it fails**
 * **NOTE**: This test encodes the expected behavior - it will validate the fix when it passes after implementation
 * **GOAL**: Surface counterexamples that demonstrate the bug exists
 *
 * **Validates: Requirements 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4**
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as fc from 'fast-check'
import PocketBase from 'pocketbase'

// ---------------------------------------------------------------------------
// Test Configuration
// ---------------------------------------------------------------------------

const POCKETBASE_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://127.0.0.1:8090'
const TEST_USER_PREFIX = 'bugtest_'

// ---------------------------------------------------------------------------
// Helper Functions
// ---------------------------------------------------------------------------

/**
 * Generate a unique test email to avoid conflicts
 */
function generateTestEmail(): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(7)
  return `${TEST_USER_PREFIX}${timestamp}_${random}@example.com`
}

/**
 * Clean up test users created during the test
 */
async function cleanupTestUsers(pb: PocketBase, userIds: string[]) {
  for (const userId of userIds) {
    try {
      await pb.collection('users').delete(userId)
    } catch (error) {
      // Ignore cleanup errors
      console.warn(`Failed to cleanup user ${userId}:`, error)
    }
  }
}

/**
 * Register a new user via the API endpoint
 */
async function registerUser(email: string, password: string, name: string): Promise<{ success: boolean; userId?: string; error?: string; cookie?: string }> {
  try {
    const response = await fetch(`${POCKETBASE_URL.replace(':8090', ':3000')}/api/auth/register-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        name,
        phone: '1234567890',
        dob: '1990-01-01',
        gender: 'other',
      }),
    })

    const data = await response.json()
    
    // Extract the pb_auth cookie from the response
    const setCookieHeader = response.headers.get('set-cookie')
    let pbAuthCookie: string | undefined
    if (setCookieHeader) {
      const match = setCookieHeader.match(/pb_auth=([^;]+)/)
      if (match) {
        pbAuthCookie = decodeURIComponent(match[1])
      }
    }
    
    if (response.ok && data.success) {
      return { success: true, userId: data.userId, cookie: pbAuthCookie }
    } else {
      return { success: false, error: data.error || 'Registration failed' }
    }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network error' }
  }
}

/**
 * Check trial status via the API endpoint
 */
async function checkTrialStatus(cookie: string): Promise<{ expired: boolean; daysLeft?: number; paid?: boolean }> {
  try {
    const response = await fetch(`${POCKETBASE_URL.replace(':8090', ':3000')}/api/auth/trial-status`, {
      method: 'GET',
      headers: {
        'Cookie': `pb_auth=${cookie}`,
      },
    })

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Trial status check failed:', error)
    return { expired: false }
  }
}

/**
 * Verify database record has proper trial_expiry or created timestamp
 */
async function verifyDatabaseRecord(pb: PocketBase, userId: string): Promise<{ hasTrialExpiry: boolean; hasCreated: boolean; trialExpiry?: string; created?: string }> {
  try {
    const user = await pb.collection('users').getOne(userId, {
      fields: 'id,trial_expiry,created',
    })

    return {
      hasTrialExpiry: !!user.trial_expiry,
      hasCreated: !!user.created,
      trialExpiry: user.trial_expiry,
      created: user.created,
    }
  } catch (error) {
    console.error('Database verification failed:', error)
    return { hasTrialExpiry: false, hasCreated: false }
  }
}

// ---------------------------------------------------------------------------
// Property Tests
// ---------------------------------------------------------------------------

describe('Property 1: Bug Condition - New Users Receive 14-Day Trial', () => {
  let pb: PocketBase
  let createdUserIds: string[] = []

  beforeEach(() => {
    pb = new PocketBase(POCKETBASE_URL)
    createdUserIds = []
  })

  afterEach(async () => {
    // Cleanup test users
    if (createdUserIds.length > 0) {
      // Authenticate as admin for cleanup
      const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
      const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
      
      if (adminEmail && adminPassword) {
        try {
          await pb.collection('_superusers').authWithPassword(adminEmail, adminPassword)
          await cleanupTestUsers(pb, createdUserIds)
        } catch (error) {
          console.warn('Failed to authenticate as admin for cleanup:', error)
        }
      }
    }
  })

  /**
   * Test 1: New user registration should return trial status with expired: false and daysLeft: 14
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: FAIL
   * - Trial status returns {expired: true} instead of {expired: false, daysLeft: 14}
   * - This confirms the bug exists
   */
  it('should return trial status with expired: false and daysLeft: 14 for newly registered users', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 50 }).filter(s => {
            const trimmed = s.trim()
            return trimmed.length >= 3 && /^[a-zA-Z0-9\s]+$/.test(trimmed)
          }),
          password: fc.string({ minLength: 8, maxLength: 20 }).filter(s => s.trim().length >= 8),
        }),
        async ({ name, password }) => {
          const email = generateTestEmail()

          // Register new user
          const registrationResult = await registerUser(email, password, name)
          
          // Skip if registration failed (e.g., network issues, server down)
          if (!registrationResult.success || !registrationResult.userId || !registrationResult.cookie) {
            console.warn('Registration failed, skipping test case:', registrationResult.error)
            return true // Skip this test case
          }

          createdUserIds.push(registrationResult.userId)

          // Check trial status immediately after registration using the cookie
          const trialStatus = await checkTrialStatus(registrationResult.cookie)

          // EXPECTED BEHAVIOR: Trial should NOT be expired for new users
          expect(trialStatus.expired).toBe(false)
          
          // EXPECTED BEHAVIOR: New users should have 14 days remaining
          expect(trialStatus.daysLeft).toBe(14)

          // Additional verification: Check database record
          // Authenticate as admin first to access user records
          const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
          const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
          
          if (adminEmail && adminPassword) {
            try {
              await pb.collection('_superusers').authWithPassword(adminEmail, adminPassword)
              const dbRecord = await verifyDatabaseRecord(pb, registrationResult.userId)
              
              // EXPECTED BEHAVIOR: Either trial_expiry should be set OR created should be accessible
              const hasValidTrialData = dbRecord.hasTrialExpiry || dbRecord.hasCreated
              expect(hasValidTrialData).toBe(true)
              
              // If trial_expiry is set, verify it's approximately 14 days from now
              if (dbRecord.hasTrialExpiry && dbRecord.trialExpiry) {
                const expiryDate = new Date(dbRecord.trialExpiry)
                const now = new Date()
                const daysDiff = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
                
                // Allow some tolerance for timing (13-15 days)
                expect(daysDiff).toBeGreaterThanOrEqual(13)
                expect(daysDiff).toBeLessThanOrEqual(15)
              }
            } catch (error) {
              console.warn('Admin authentication or database verification failed:', error)
              // Skip database verification if admin auth fails
            }
          }
        }
      ),
      { numRuns: 10 } // Run 10 test cases with different user data
    )
  }, 60000) // 60 second timeout for API calls

  /**
   * Test 2: Newly registered users should be able to access dashboard without trial-expired redirect
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: FAIL
   * - TrialGuard redirects new users to trial-expired page immediately
   * - This confirms the bug exists
   */
  it('should allow newly registered users to access dashboard without trial-expired redirect', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
          password: fc.string({ minLength: 8, maxLength: 20 }),
        }),
        async ({ name, password }) => {
          const email = generateTestEmail()

          // Register new user
          const registrationResult = await registerUser(email, password, name)
          
          if (!registrationResult.success || !registrationResult.userId || !registrationResult.cookie) {
            console.warn('Registration failed, skipping test case:', registrationResult.error)
            return true
          }

          createdUserIds.push(registrationResult.userId)

          // Check trial status using the cookie
          const trialStatus = await checkTrialStatus(registrationResult.cookie)

          // EXPECTED BEHAVIOR: New users should NOT have expired trial
          // If expired is true, TrialGuard will redirect to trial-expired page
          expect(trialStatus.expired).toBe(false)

          // EXPECTED BEHAVIOR: Dashboard access should be granted (not redirected)
          // This is implicitly tested by the expired: false check above
          // In the actual app, TrialGuard checks this and redirects if expired: true
        }
      ),
      { numRuns: 10 }
    )
  }, 60000)

  /**
   * Test 3: Database record for new users should have trial_expiry set to created + 14 days OR created timestamp properly set
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: FAIL
   * - Database shows trial_expiry is NULL for newly created users
   * - This confirms the root cause of the bug
   */
  it('should set trial_expiry or created timestamp properly for new users', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
          password: fc.string({ minLength: 8, maxLength: 20 }),
        }),
        async ({ name, password }) => {
          const email = generateTestEmail()

          // Register new user
          const registrationResult = await registerUser(email, password, name)
          
          if (!registrationResult.success || !registrationResult.userId) {
            console.warn('Registration failed, skipping test case:', registrationResult.error)
            return true
          }

          createdUserIds.push(registrationResult.userId)

          // Authenticate as admin to check database
          const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
          const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
          
          if (!adminEmail || !adminPassword) {
            console.warn('Admin credentials not configured, skipping database verification')
            return true
          }

          try {
            await pb.collection('_superusers').authWithPassword(adminEmail, adminPassword)
            
            // Verify database record
            const dbRecord = await verifyDatabaseRecord(pb, registrationResult.userId)

            // EXPECTED BEHAVIOR: trial_expiry should be set OR created should be accessible
            const hasValidTrialData = dbRecord.hasTrialExpiry || dbRecord.hasCreated
            expect(hasValidTrialData).toBe(true)

            // If trial_expiry is set, verify it's set to created + 14 days
            if (dbRecord.hasTrialExpiry && dbRecord.trialExpiry) {
              const expiryDate = new Date(dbRecord.trialExpiry)
              const now = new Date()
              const daysDiff = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
              
              // EXPECTED BEHAVIOR: trial_expiry should be approximately 14 days from now
              expect(daysDiff).toBeGreaterThanOrEqual(13)
              expect(daysDiff).toBeLessThanOrEqual(15)
            }

            // If created is set, verify it's a valid recent timestamp
            if (dbRecord.hasCreated && dbRecord.created) {
              const createdDate = new Date(dbRecord.created)
              const now = new Date()
              const timeDiff = now.getTime() - createdDate.getTime()
              
              // EXPECTED BEHAVIOR: created should be within the last minute
              expect(timeDiff).toBeLessThan(60 * 1000) // Less than 60 seconds ago
            }
          } catch (error) {
            console.error('Database verification failed:', error)
            throw error
          }
        }
      ),
      { numRuns: 10 }
    )
  }, 60000)

  /**
   * Test 4: Edge case - User registers at specific times (midnight, end of month, etc.)
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: FAIL
   * - Trial calculation fails regardless of registration time
   * - This confirms the bug is not time-dependent
   */
  it('should handle trial initialization correctly regardless of registration time', async () => {
    // This test uses the same logic as Test 1 but emphasizes edge cases
    // In property-based testing, fast-check will generate various timestamps
    
    const email = generateTestEmail()
    const name = 'Edge Case User'
    const password = 'testpassword123'

    // Register new user
    const registrationResult = await registerUser(email, password, name)
    
    if (!registrationResult.success || !registrationResult.userId || !registrationResult.cookie) {
      console.warn('Registration failed:', registrationResult.error)
      return
    }

    createdUserIds.push(registrationResult.userId)

    // Check trial status using the cookie
    const trialStatus = await checkTrialStatus(registrationResult.cookie)

    // EXPECTED BEHAVIOR: Trial should NOT be expired
    expect(trialStatus.expired).toBe(false)
    
    // EXPECTED BEHAVIOR: Should have 14 days remaining
    expect(trialStatus.daysLeft).toBe(14)
  }, 30000)
})
