# New User Trial Initialization Bug - Bugfix Design

## Overview

New users are immediately seeing the "your 14 day trial has ended" message upon account creation instead of receiving a proper 14-day trial period. The bug occurs in the user registration flow where the trial period initialization is not working correctly. The fix will ensure that new users receive a full 14-day trial period starting from their registration timestamp by properly initializing the trial expiry date during user creation.

The approach is to modify the registration endpoint (`/app/api/auth/register-user/route.ts`) to explicitly set a trial expiry date when creating new user records, ensuring the trial status API can correctly calculate trial validity.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug - when a new user completes registration and the system fails to properly initialize their trial period
- **Property (P)**: The desired behavior when new users register - they should receive a full 14-day trial period starting from registration
- **Preservation**: Existing trial checking logic for users with active trials, expired trials, paid plans, and admin roles must remain unchanged
- **register-user endpoint**: The API route in `/app/api/auth/register-user/route.ts` that handles new user registration
- **trial-status endpoint**: The API route in `/app/api/auth/trial-status/route.ts` that calculates trial expiry status
- **trial_expiry field**: A database field (currently not in schema) that should store the explicit trial expiration date
- **created field**: The `created_at` timestamp in the users table that records when the account was created
- **TrialGuard component**: The client-side component in `/components/dashboard/trial-guard.tsx` that enforces trial restrictions

## Bug Details

### Bug Condition

The bug manifests when a new user completes registration and immediately accesses the dashboard. The `trial-status` API endpoint incorrectly calculates the trial as expired, causing the `TrialGuard` component to redirect the user to the trial expired page. The registration endpoint does not set the `trial_expiry` field, and the fallback logic using the `created` field is failing to correctly calculate the trial period.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type UserRegistrationEvent
  OUTPUT: boolean
  
  RETURN input.isNewRegistration = true
         AND input.userRecord.trial_expiry IS NULL
         AND input.userRecord.created IS NULL OR INVALID
         AND trialStatusCheck(input.userId) = EXPIRED
END FUNCTION
```

### Examples

- **New user registers with email "user@example.com"**: Expected to see dashboard with 14 days trial remaining, but instead sees "your 14 day trial has ended" message immediately
- **New user completes registration form**: Expected to access dashboard features for 14 days, but is redirected to trial-expired page on first login
- **New user checks trial status via API**: Expected to receive `{expired: false, daysLeft: 14}`, but receives `{expired: true, daysLeft: 0}`
- **Edge case - User registers at 11:59 PM**: Expected to have full 14 days (336 hours) from registration timestamp, not just 13 days

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Existing users with active trials (not expired) must continue to access the dashboard and see correct days remaining
- Existing users with genuinely expired trials (14+ days after creation) must continue to be redirected to the trial expired page
- Paid users must continue to bypass trial checks and have full access
- Admin users (super_admin, admin, operations, support) must continue to bypass trial checks
- The trial status API must continue to return accurate day counts for the trial banner display
- The trial banner display logic (showing warning when ≤7 days remain) must continue to work correctly

**Scope:**
All inputs that do NOT involve new user registration should be completely unaffected by this fix. This includes:
- Existing user login flows
- Trial status checks for users who already have trial_expiry or created timestamps
- Paid user access patterns
- Admin user access patterns
- Trial expiration calculations for users with active or expired trials

## Hypothesized Root Cause

Based on the bug description and code analysis, the most likely issues are:

1. **Missing trial_expiry Field Initialization**: The registration endpoint does not set the `trial_expiry` field when creating new users, leaving it NULL. The trial-status endpoint expects this field to exist or falls back to `created + 14 days`, but the fallback may be failing.

2. **Missing or Invalid created Timestamp**: The `created` field (likely `created_at` in the database) may not be properly set during user creation in PocketBase, or the field name mismatch between code (`created`) and schema (`created_at`) is causing the fallback logic to fail.

3. **PocketBase Auto-Field Behavior**: PocketBase may not automatically populate the `created` field during user creation, or the field is populated but not immediately available when the trial-status check occurs (timing issue).

4. **Field Name Mismatch**: The trial-status endpoint queries for `created` field but the database schema uses `created_at`, causing the fallback calculation to receive NULL or undefined values.

## Correctness Properties

Property 1: Bug Condition - New Users Receive 14-Day Trial

_For any_ new user registration where the user completes the registration form and creates an account, the system SHALL initialize the trial period such that the trial-status endpoint returns `{expired: false, daysLeft: 14}` immediately after registration, allowing the user to access the dashboard for the full 14-day trial period.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

Property 2: Preservation - Existing Trial Logic Unchanged

_For any_ user who is NOT a newly registered user (existing users with active trials, expired trials, paid plans, or admin roles), the system SHALL produce exactly the same trial status calculation and access control behavior as before the fix, preserving all existing trial checking logic.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct (missing trial_expiry initialization and potential created field issues):

**File**: `app/api/auth/register-user/route.ts`

**Function**: `POST` handler

**Specific Changes**:
1. **Add Trial Expiry Calculation**: After creating the user record, calculate the trial expiry date as `now + 14 days`
   - Use JavaScript Date manipulation: `new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)`
   - Format the date appropriately for PocketBase storage

2. **Update User Record with Trial Expiry**: After user creation, immediately update the user record to set the `trial_expiry` field
   - Use `pb.collection('users').update(userId, { trial_expiry: expiryDate })`
   - Ensure this happens before the response is returned

3. **Verify created Field**: Ensure the `created` or `created_at` field is properly set during user creation
   - Check if PocketBase auto-populates this field
   - If not, explicitly set it during user creation

4. **Error Handling**: Add error handling for the trial expiry update operation
   - Log errors but don't fail the registration if trial expiry update fails
   - This ensures registration completes even if trial initialization has issues

5. **Alternative Approach (if trial_expiry field doesn't exist)**: If the database schema doesn't have a `trial_expiry` field, ensure the `created` field is properly accessible
   - Verify field name matches between code and schema (`created` vs `created_at`)
   - Update trial-status endpoint to use correct field name if mismatch exists

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on unfixed code, then verify the fix works correctly and preserves existing behavior.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm or refute the root cause analysis. If we refute, we will need to re-hypothesize.

**Test Plan**: Write tests that simulate new user registration and immediately check trial status. Run these tests on the UNFIXED code to observe failures and understand the root cause. Inspect the database to verify whether `trial_expiry` and `created` fields are properly set.

**Test Cases**:
1. **New User Registration Test**: Create a new user via the registration endpoint, then immediately call trial-status endpoint (will fail on unfixed code - should show expired: true instead of expired: false)
2. **Database Field Inspection**: After registration, query the users table to check if `trial_expiry` is NULL and if `created`/`created_at` is properly set (will reveal which field is missing)
3. **Trial Status Calculation Test**: For a newly created user, verify the trial-status endpoint's calculation logic with mock data (will fail if field name mismatch exists)
4. **Immediate Dashboard Access Test**: Simulate new user registration followed by dashboard access to verify TrialGuard behavior (will fail on unfixed code - redirects to trial-expired page)

**Expected Counterexamples**:
- Trial status returns `{expired: true}` immediately after registration instead of `{expired: false, daysLeft: 14}`
- Database inspection shows `trial_expiry` field is NULL for newly created users
- Possible causes: missing trial_expiry initialization, created field not accessible, field name mismatch

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds (new user registrations), the fixed function produces the expected behavior (14-day trial period).

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := registerUser_fixed(input)
  trialStatus := checkTrialStatus(result.userId)
  ASSERT trialStatus.expired = false
  ASSERT trialStatus.daysLeft = 14
  ASSERT userCanAccessDashboard(result.userId) = true
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold (existing users, paid users, admin users), the fixed function produces the same result as the original function.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT trialStatus_original(input) = trialStatus_fixed(input)
  ASSERT dashboardAccess_original(input) = dashboardAccess_fixed(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across the input domain (different user types, trial states, timestamps)
- It catches edge cases that manual unit tests might miss (users created exactly 14 days ago, users with partial day remaining)
- It provides strong guarantees that behavior is unchanged for all non-buggy inputs

**Test Plan**: Observe behavior on UNFIXED code first for existing users with various trial states, then write property-based tests capturing that behavior.

**Test Cases**:
1. **Active Trial Preservation**: Observe that users with 5 days remaining can access dashboard on unfixed code, then verify this continues after fix
2. **Expired Trial Preservation**: Observe that users with genuinely expired trials (15+ days old) are redirected to trial-expired page on unfixed code, then verify this continues after fix
3. **Paid User Preservation**: Observe that paid users bypass trial checks on unfixed code, then verify this continues after fix
4. **Admin User Preservation**: Observe that admin users bypass trial checks on unfixed code, then verify this continues after fix
5. **Trial Banner Preservation**: Observe that trial banner shows correct days remaining for users with ≤7 days on unfixed code, then verify this continues after fix

### Unit Tests

- Test new user registration sets trial_expiry field correctly (14 days from now)
- Test trial-status endpoint returns correct values for newly registered users
- Test edge cases (registration at midnight, leap year dates, timezone handling)
- Test that existing user trial calculations remain unchanged

### Property-Based Tests

- Generate random registration timestamps and verify trial expiry is always set to timestamp + 14 days
- Generate random existing user states (various days remaining) and verify trial status calculations remain consistent
- Test that all user types (new, existing, paid, admin) receive correct trial status across many scenarios

### Integration Tests

- Test full registration flow: register → login → check trial status → access dashboard
- Test that new users see trial banner with 14 days remaining
- Test that trial countdown works correctly over time for new users
- Test that switching between user types (new user becomes paid user) works correctly
