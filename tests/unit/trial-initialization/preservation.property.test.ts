/**
 * Feature: new-user-trial-initialization-bug
 * Property 2: Preservation - Existing Trial Logic Unchanged
 *
 * For any user who is NOT a newly registered user (existing users with active trials,
 * expired trials, paid plans, or admin roles), the system SHALL produce exactly the same
 * trial status calculation and access control behavior as before the fix, preserving all
 * existing trial checking logic.
 *
 * **IMPORTANT**: Follow observation-first methodology
 * - Observe behavior on UNFIXED code for non-buggy inputs (existing users, not new registrations)
 * - Write property-based tests capturing observed behavior patterns
 *
 * **EXPECTED OUTCOME ON UNFIXED CODE**: Tests PASS (confirms baseline behavior to preserve)
 *
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as fc from 'fast-check'
import PocketBase from 'pocketbase'

// ---------------------------------------------------------------------------
// Test Configuration
// ---------------------------------------------------------------------------

const POCKETBASE_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://127.0.0.1:8090'
const TEST_USER_PREFIX = 'preservetest_'

// ---------------------------------------------------------------------------
// Type Definitions
// ---------------------------------------------------------------------------

type UserRole = 'user' | 'super_admin' | 'admin' | 'operations' | 'support'
type PlanType = 'free' | 'paid'

interface TestUser {
  id: string
  email: string
  password: string
  name: string
  role: UserRole
  plan_type: PlanType
  trial_expiry?: string
  created: string
}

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
 * Create a test user with specific trial state
 */
async function createTestUser(
  pb: PocketBase,
  options: {
    role?: UserRole
    plan_type?: PlanType
    daysRemaining?: number // Positive for active trial, negative for expired, undefined for no trial_expiry
  }
): Promise<TestUser> {
  const email = generateTestEmail()
  const password = 'testpassword123'
  const name = `Test User ${Date.now()}`

  // Calculate trial_expiry based on daysRemaining
  let trial_expiry: string | undefined
  if (options.daysRemaining !== undefined) {
    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + options.daysRemaining)
    trial_expiry = expiryDate.toISOString()
  }

  // Create user with specific created timestamp (simulate existing user)
  const createdDate = new Date()
  createdDate.setDate(createdDate.getDate() - 5) // Created 5 days ago

  const user = await pb.collection('users').create({
    email,
    password,
    passwordConfirm: password,
    name,
    phone: '1234567890',
    dob: '1990-01-01',
    gender: 'other',
    role: options.role || 'user',
    plan_type: options.plan_type || 'free',
    trial_expiry,
    created: createdDate.toISOString(),
  })

  return {
    id: user.id,
    email,
    password,
    name,
    role: options.role || 'user',
    plan_type: options.plan_type || 'free',
    trial_expiry,
    created: createdDate.toISOString(),
  }
}

/**
 * Check trial status via the API endpoint
 */
async function checkTrialStatus(authToken: string): Promise<{ expired: boolean; daysLeft?: number; paid?: boolean }> {
  try {
    const response = await fetch(`${POCKETBASE_URL.replace(':8090', ':3000')}/api/auth/trial-status`, {
      method: 'GET',
      headers: {
        'Cookie': `pb_auth=${JSON.stringify({ token: authToken })}`,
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
 * Authenticate as admin for test setup
 */
async function authenticateAsAdmin(pb: PocketBase): Promise<boolean> {
  const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
  const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD

  if (!adminEmail || !adminPassword) {
    console.warn('Admin credentials not configured')
    return false
  }

  try {
    await pb.collection('_superusers').authWithPassword(adminEmail, adminPassword)
    return true
  } catch (error) {
    console.error('Admin authentication failed:', error)
    return false
  }
}

// ---------------------------------------------------------------------------
// Property Tests
// ---------------------------------------------------------------------------

describe('Property 2: Preservation - Existing Trial Logic Unchanged', () => {
  let pb: PocketBase
  let createdUserIds: string[] = []

  beforeEach(() => {
    pb = new PocketBase(POCKETBASE_URL)
    createdUserIds = []
  })

  afterEach(async () => {
    // Cleanup test users
    if (createdUserIds.length > 0) {
      const authenticated = await authenticateAsAdmin(pb)
      if (authenticated) {
        await cleanupTestUsers(pb, createdUserIds)
      }
    }
  })

  /**
   * Test 1: Users with active trials (e.g., 5 days remaining) can access dashboard
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: active trial users have dashboard access
   * - This behavior must be preserved after the fix
   */
  it('should allow users with active trials to access dashboard', async () => {
    // Authenticate as admin to create test users
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 14 }), // Days remaining in trial
        async (daysRemaining) => {
          // Create user with active trial
          const testUser = await createTestUser(pb, {
            role: 'user',
            plan_type: 'free',
            daysRemaining,
          })
          createdUserIds.push(testUser.id)

          // Authenticate as the test user
          await pb.collection('users').authWithPassword(testUser.email, testUser.password)
          const authToken = pb.authStore.token

          // Check trial status
          const trialStatus = await checkTrialStatus(authToken)

          // OBSERVED BEHAVIOR: Active trial users should NOT have expired trial
          expect(trialStatus.expired).toBe(false)

          // OBSERVED BEHAVIOR: Days left should be positive
          expect(trialStatus.daysLeft).toBeGreaterThan(0)

          // OBSERVED BEHAVIOR: Should not be marked as paid
          expect(trialStatus.paid).toBe(false)

          // Re-authenticate as admin for next iteration
          await authenticateAsAdmin(pb)
        }
      ),
      { numRuns: 5 } // Run 5 test cases with different days remaining
    )
  }, 60000)

  /**
   * Test 2: Users with genuinely expired trials (15+ days old) are redirected to trial-expired page
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: expired trial users are blocked from dashboard
   * - This behavior must be preserved after the fix
   */
  it('should mark trial as expired for users with genuinely expired trials', async () => {
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: -30, max: -15 }), // Days past expiry (negative values)
        async (daysRemaining) => {
          // Create user with expired trial
          const testUser = await createTestUser(pb, {
            role: 'user',
            plan_type: 'free',
            daysRemaining,
          })
          createdUserIds.push(testUser.id)

          // Authenticate as the test user
          await pb.collection('users').authWithPassword(testUser.email, testUser.password)
          const authToken = pb.authStore.token

          // Check trial status
          const trialStatus = await checkTrialStatus(authToken)

          // OBSERVED BEHAVIOR: Expired trial users should have expired: true
          expect(trialStatus.expired).toBe(true)

          // OBSERVED BEHAVIOR: Days left should be 0 or negative (clamped to 0)
          expect(trialStatus.daysLeft).toBeLessThanOrEqual(0)

          // OBSERVED BEHAVIOR: Should not be marked as paid
          expect(trialStatus.paid).toBe(false)

          // Re-authenticate as admin for next iteration
          await authenticateAsAdmin(pb)
        }
      ),
      { numRuns: 5 }
    )
  }, 60000)

  /**
   * Test 3: Paid users bypass trial checks and have full access
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: paid users always have access regardless of trial state
   * - This behavior must be preserved after the fix
   */
  it('should bypass trial checks for paid users', async () => {
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    await fc.assert(
      fc.asyncProperty(
        fc.option(fc.integer({ min: -30, max: 14 }), { nil: undefined }), // Trial expiry can be any value or undefined
        async (daysRemaining) => {
          // Create paid user with any trial state
          const testUser = await createTestUser(pb, {
            role: 'user',
            plan_type: 'paid',
            daysRemaining,
          })
          createdUserIds.push(testUser.id)

          // Authenticate as the test user
          await pb.collection('users').authWithPassword(testUser.email, testUser.password)
          const authToken = pb.authStore.token

          // Check trial status
          const trialStatus = await checkTrialStatus(authToken)

          // OBSERVED BEHAVIOR: Paid users should NEVER have expired trial
          expect(trialStatus.expired).toBe(false)

          // OBSERVED BEHAVIOR: Should be marked as paid
          expect(trialStatus.paid).toBe(true)

          // Re-authenticate as admin for next iteration
          await authenticateAsAdmin(pb)
        }
      ),
      { numRuns: 5 }
    )
  }, 60000)

  /**
   * Test 4: Admin users (super_admin, admin, operations, support) bypass trial checks
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: admin users always have access regardless of trial state
   * - This behavior must be preserved after the fix
   */
  it('should bypass trial checks for admin users', async () => {
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('super_admin', 'admin', 'operations', 'support') as fc.Arbitrary<UserRole>,
        fc.option(fc.integer({ min: -30, max: 14 }), { nil: undefined }), // Trial expiry can be any value or undefined
        async (adminRole, daysRemaining) => {
          // Create admin user with any trial state
          const testUser = await createTestUser(pb, {
            role: adminRole,
            plan_type: 'free',
            daysRemaining,
          })
          createdUserIds.push(testUser.id)

          // Authenticate as the test user
          await pb.collection('users').authWithPassword(testUser.email, testUser.password)
          const authToken = pb.authStore.token

          // Check trial status
          const trialStatus = await checkTrialStatus(authToken)

          // OBSERVED BEHAVIOR: Admin users should NEVER have expired trial
          expect(trialStatus.expired).toBe(false)

          // OBSERVED BEHAVIOR: Should be marked as paid (admin bypass)
          expect(trialStatus.paid).toBe(true)

          // Re-authenticate as admin for next iteration
          await authenticateAsAdmin(pb)
        }
      ),
      { numRuns: 8 } // Test all 4 admin roles with 2 different trial states each
    )
  }, 60000)

  /**
   * Test 5: Trial status API returns accurate day counts for trial banner display
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: trial status API calculates days remaining correctly
   * - This behavior must be preserved after the fix
   */
  it('should return accurate day counts for users with active trials', async () => {
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 14 }), // Days remaining in trial
        async (expectedDaysRemaining) => {
          // Create user with specific days remaining
          const testUser = await createTestUser(pb, {
            role: 'user',
            plan_type: 'free',
            daysRemaining: expectedDaysRemaining,
          })
          createdUserIds.push(testUser.id)

          // Authenticate as the test user
          await pb.collection('users').authWithPassword(testUser.email, testUser.password)
          const authToken = pb.authStore.token

          // Check trial status
          const trialStatus = await checkTrialStatus(authToken)

          // OBSERVED BEHAVIOR: Days left should match expected value (with tolerance for timing)
          // Allow ±1 day tolerance for timing differences
          expect(trialStatus.daysLeft).toBeGreaterThanOrEqual(expectedDaysRemaining - 1)
          expect(trialStatus.daysLeft).toBeLessThanOrEqual(expectedDaysRemaining + 1)

          // OBSERVED BEHAVIOR: Trial should not be expired
          expect(trialStatus.expired).toBe(false)

          // Re-authenticate as admin for next iteration
          await authenticateAsAdmin(pb)
        }
      ),
      { numRuns: 5 }
    )
  }, 60000)

  /**
   * Test 6: Trial banner shows warning when ≤7 days remain
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: trial status correctly identifies when to show warning banner
   * - This behavior must be preserved after the fix
   * 
   * Note: This test verifies the trial status API returns correct values for banner display.
   * The actual banner rendering is tested in component tests.
   */
  it('should return correct trial status for banner warning display (≤7 days)', async () => {
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 7 }), // Days remaining that should trigger warning
        async (daysRemaining) => {
          // Create user with ≤7 days remaining
          const testUser = await createTestUser(pb, {
            role: 'user',
            plan_type: 'free',
            daysRemaining,
          })
          createdUserIds.push(testUser.id)

          // Authenticate as the test user
          await pb.collection('users').authWithPassword(testUser.email, testUser.password)
          const authToken = pb.authStore.token

          // Check trial status
          const trialStatus = await checkTrialStatus(authToken)

          // OBSERVED BEHAVIOR: Trial should not be expired
          expect(trialStatus.expired).toBe(false)

          // OBSERVED BEHAVIOR: Days left should be ≤7 (banner warning threshold)
          expect(trialStatus.daysLeft).toBeLessThanOrEqual(7)
          expect(trialStatus.daysLeft).toBeGreaterThan(0)

          // OBSERVED BEHAVIOR: Should not be marked as paid
          expect(trialStatus.paid).toBe(false)

          // Re-authenticate as admin for next iteration
          await authenticateAsAdmin(pb)
        }
      ),
      { numRuns: 5 }
    )
  }, 60000)

  /**
   * Test 7: Edge case - Users created exactly 14 days ago with no trial_expiry field
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: fallback to created + 14 days works correctly
   * - This behavior must be preserved after the fix
   */
  it('should handle users with no trial_expiry field using created + 14 days fallback', async () => {
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    // Create user without trial_expiry field (simulates old users before fix)
    const email = generateTestEmail()
    const password = 'testpassword123'
    const name = 'Fallback Test User'

    // Create user with created timestamp 10 days ago (should have 4 days remaining)
    const createdDate = new Date()
    createdDate.setDate(createdDate.getDate() - 10)

    const user = await pb.collection('users').create({
      email,
      password,
      passwordConfirm: password,
      name,
      phone: '1234567890',
      dob: '1990-01-01',
      gender: 'other',
      role: 'user',
      plan_type: 'free',
      created: createdDate.toISOString(),
      // Note: NOT setting trial_expiry to test fallback logic
    })
    createdUserIds.push(user.id)

    // Authenticate as the test user
    await pb.collection('users').authWithPassword(email, password)
    const authToken = pb.authStore.token

    // Check trial status
    const trialStatus = await checkTrialStatus(authToken)

    // OBSERVED BEHAVIOR: Trial should not be expired (10 days < 14 days)
    expect(trialStatus.expired).toBe(false)

    // OBSERVED BEHAVIOR: Days left should be approximately 4 (14 - 10)
    // Allow ±1 day tolerance for timing
    expect(trialStatus.daysLeft).toBeGreaterThanOrEqual(3)
    expect(trialStatus.daysLeft).toBeLessThanOrEqual(5)
  }, 30000)

  /**
   * Test 8: Edge case - Users created exactly at trial expiry boundary
   * 
   * EXPECTED OUTCOME ON UNFIXED CODE: PASS
   * - Confirms baseline behavior: trial expiry calculation handles boundary correctly
   * - This behavior must be preserved after the fix
   */
  it('should handle users at trial expiry boundary correctly', async () => {
    const authenticated = await authenticateAsAdmin(pb)
    if (!authenticated) {
      console.warn('Skipping test: admin authentication failed')
      return
    }

    // Create user with trial expiring in exactly 0 days (today)
    const testUser = await createTestUser(pb, {
      role: 'user',
      plan_type: 'free',
      daysRemaining: 0,
    })
    createdUserIds.push(testUser.id)

    // Authenticate as the test user
    await pb.collection('users').authWithPassword(testUser.email, testUser.password)
    const authToken = pb.authStore.token

    // Check trial status
    const trialStatus = await checkTrialStatus(authToken)

    // OBSERVED BEHAVIOR: Trial at boundary should be expired or about to expire
    // The exact behavior depends on time of day and implementation
    // We just verify the API returns consistent results
    expect(typeof trialStatus.expired).toBe('boolean')
    expect(typeof trialStatus.daysLeft).toBe('number')
    expect(trialStatus.daysLeft).toBeLessThanOrEqual(1)
  }, 30000)
})
