# Implementation Plan

- [x] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - New Users Receive 14-Day Trial
  - **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior - it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples that demonstrate the bug exists
  - **Scoped PBT Approach**: Scope the property to new user registration events where trial_expiry is NULL and trial status incorrectly returns expired
  - Test that for new user registrations, the trial-status endpoint returns `{expired: false, daysLeft: 14}` immediately after registration
  - Test that newly registered users can access the dashboard without being redirected to trial-expired page
  - Test that the database record for new users has either trial_expiry set to created + 14 days OR created timestamp properly set
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS (this is correct - it proves the bug exists)
  - Document counterexamples found:
    - Trial status returns `{expired: true}` instead of `{expired: false, daysLeft: 14}`
    - Database shows trial_expiry is NULL for newly created users
    - TrialGuard redirects new users to trial-expired page immediately
  - Mark task complete when test is written, run, and failure is documented
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4_

- [x] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Existing Trial Logic Unchanged
  - **IMPORTANT**: Follow observation-first methodology
  - Observe behavior on UNFIXED code for non-buggy inputs (existing users, not new registrations)
  - Write property-based tests capturing observed behavior patterns:
    - Users with active trials (e.g., 5 days remaining) can access dashboard
    - Users with genuinely expired trials (15+ days old) are redirected to trial-expired page
    - Paid users bypass trial checks and have full access
    - Admin users (super_admin, admin, operations, support) bypass trial checks
    - Trial status API returns accurate day counts for trial banner display
    - Trial banner shows warning when ≤7 days remain
  - Property-based testing generates many test cases for stronger guarantees across different user states and timestamps
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 3. Fix for new user trial initialization bug

  - [x] 3.1 Implement the fix in register-user endpoint
    - Add trial expiry calculation: `new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)`
    - Update user record with trial_expiry field after creation using `pb.collection('users').update(userId, { trial_expiry: expiryDate })`
    - Verify created/created_at field is properly set during user creation
    - Add error handling for trial expiry update operation (log errors but don't fail registration)
    - If trial_expiry field doesn't exist in schema, ensure created field is accessible and verify field name matches between code and schema
    - _Bug_Condition: isBugCondition(input) where input.isNewRegistration = true AND input.userRecord.trial_expiry IS NULL AND trialStatusCheck(input.userId) = EXPIRED_
    - _Expected_Behavior: For new user registrations, trial-status returns {expired: false, daysLeft: 14} and user can access dashboard_
    - _Preservation: Existing users with active trials, expired trials, paid plans, and admin roles must have unchanged trial status calculations and access control_
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 3.2 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - New Users Receive 14-Day Trial
    - **IMPORTANT**: Re-run the SAME test from task 1 - do NOT write a new test
    - The test from task 1 encodes the expected behavior
    - When this test passes, it confirms the expected behavior is satisfied
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES (confirms bug is fixed)
    - Verify trial-status returns `{expired: false, daysLeft: 14}` for new users
    - Verify new users can access dashboard without trial-expired redirect
    - Verify database has trial_expiry or created field properly set
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 3.3 Verify preservation tests still pass
    - **Property 2: Preservation** - Existing Trial Logic Unchanged
    - **IMPORTANT**: Re-run the SAME tests from task 2 - do NOT write new tests
    - Run preservation property tests from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions)
    - Confirm all existing user trial behaviors remain unchanged:
      - Active trial users still have dashboard access
      - Expired trial users still redirected to trial-expired page
      - Paid users still bypass trial checks
      - Admin users still bypass trial checks
      - Trial status API still returns accurate day counts
      - Trial banner still shows correct warnings

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
