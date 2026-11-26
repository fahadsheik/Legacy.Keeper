# Implementation Plan

- [x] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - Staff Users Trial Bypass and Operations Routing
  - **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bugs exist
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior - it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples that demonstrate both bugs exist (trial bypass bug and routing bug)
  - **Scoped PBT Approach**: For these deterministic bugs, scope the property to concrete failing cases:
    - Operations manager with active admin_user_roles sees trial expiration message
    - Support agent with active admin_user_roles gets redirected to /trial-expired
    - Admin user with active admin_user_roles shows trial warning banner
    - Operations manager navigating to /operations lands on /dashboard instead
  - Test implementation details from Bug Condition specifications in design:
    - isBugCondition_Trial: userRole IN ['Operations Manager', 'Support Agent', 'Super Admin', 'Admin'] AND activeAdminRoleExists(userId) AND trialExpirationMessageDisplayed()
    - isBugCondition_Routing: userRole === 'Operations Manager' AND intendedDestination === '/operations' AND actualDestination === '/dashboard'
  - The test assertions should match the Expected Behavior Properties from design (Properties 1 and 2)
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS (this is correct - it proves both bugs exist)
  - Document counterexamples found to understand root causes:
    - Which staff users see trial messages despite trial-status returning paid: true
    - Whether operations managers are redirected to /dashboard when navigating to /operations
    - Whether sessionStorage cache causes stale trial status for admin users
  - Mark task complete when test is written, run, and failures are documented
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Regular User Trial Enforcement and Non-Operations Routing
  - **IMPORTANT**: Follow observation-first methodology
  - Observe behavior on UNFIXED code for non-buggy inputs (regular users without admin_user_roles)
  - Write property-based tests capturing observed behavior patterns from Preservation Requirements:
    - Regular users with active trials (days > 0) can access dashboard
    - Regular users with expired trials (created > 14 days, plan_type = 'trial') are redirected to /trial-expired
    - Regular users with paid subscriptions (plan_type = 'paid') access dashboard without trial checks
    - Regular users with ≤7 days remaining see trial warning banner
    - Support agents navigate to /support portal
    - Admin users navigate to /admin/dashboard
  - Property-based testing generates many test cases for stronger guarantees
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [x] 3. Fix for operations/admin trial bypass and routing bugs

  - [x] 3.1 Implement the TrialGuard fix
    - Add early exit for portal routes (/operations, /support, /admin) to prevent interception
    - Respect the `paid` flag from trial-status response to bypass trial checks for admin users
    - Update sessionStorage cache logic to include and respect the `paid` flag
    - Ensure trial warning banner is not displayed when `paid: true`
    - Ensure no redirect to /trial-expired when `paid: true`
    - _Bug_Condition_Trial: isBugCondition_Trial(input) where input.userRole IN ['Operations Manager', 'Support Agent', 'Super Admin', 'Admin'] AND activeAdminRoleExists(input.userId) AND trialExpirationMessageDisplayed()_
    - _Bug_Condition_Routing: isBugCondition_Routing(input) where input.userRole === 'Operations Manager' AND input.intendedDestination === '/operations' AND input.actualDestination === '/dashboard'_
    - _Expected_Behavior: Properties 1 and 2 from design - staff users bypass trial checks, operations managers route to /operations_
    - _Preservation: Preservation Requirements from design - regular user trial enforcement unchanged, non-operations routing unchanged_
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 3.2 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - Staff Users Trial Bypass and Operations Routing
    - **IMPORTANT**: Re-run the SAME test from task 1 - do NOT write a new test
    - The test from task 1 encodes the expected behavior
    - When this test passes, it confirms both bugs are fixed:
      - Staff users with admin_user_roles bypass trial checks completely
      - Operations managers successfully navigate to /operations without redirection
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES (confirms both bugs are fixed)
    - _Requirements: Expected Behavior Properties 1 and 2 from design_

  - [x] 3.3 Verify preservation tests still pass
    - **Property 2: Preservation** - Regular User Trial Enforcement and Non-Operations Routing
    - **IMPORTANT**: Re-run the SAME tests from task 2 - do NOT write new tests
    - Run preservation property tests from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions)
    - Confirm all tests still pass after fix:
      - Regular users continue to have trial enforcement
      - Support agents continue to route to /support
      - Admin users continue to route to /admin/dashboard

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
