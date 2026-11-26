# Operations/Admin Trial Bypass and Routing Bugfix Design

## Overview

This design addresses two distinct but related bugs affecting operations, support, and admin staff users:

1. **Trial Bypass Bug**: Staff users with active admin_user_roles are incorrectly shown "Your 14-day free trial has ended" messages despite the trial-status endpoint returning `{ expired: false, paid: true }` for them.

2. **Operations Routing Bug**: Operations managers are redirected to `/dashboard` instead of `/operations` after successful login, despite the login flow correctly attempting to navigate to `/operations`.

The fix strategy involves:
- **Bug 1**: Ensuring the TrialGuard component respects the `paid: true` flag from the trial-status endpoint
- **Bug 2**: Preventing the dashboard layout's TrialGuard wrapper from interfering with operations portal navigation

## Glossary

- **Bug_Condition_Trial (C1)**: The condition that triggers the trial expiration bug - when staff users with admin roles are shown trial expiration messages
- **Bug_Condition_Routing (C2)**: The condition that triggers the routing bug - when operations managers are redirected away from /operations to /dashboard
- **Property_Trial (P1)**: The desired behavior when staff users authenticate - immediate access without trial checks
- **Property_Routing (P2)**: The desired behavior when operations managers log in - direct navigation to /operations portal
- **Preservation**: Existing trial enforcement behavior for regular users that must remain unchanged
- **TrialGuard**: The React component in `components/dashboard/trial-guard.tsx` that checks trial status and enforces redirects
- **trial-status endpoint**: The API route at `/api/auth/trial-status` that determines trial expiration and admin bypass logic
- **admin_user_roles**: The PocketBase collection that stores staff role assignments (operations, support, admin, etc.)
- **ops_auth cookie**: The session cookie set by `/api/operations/set-session` that authenticates operations managers

## Bug Details

### Bug Condition - Trial Bypass

The trial bypass bug manifests when staff users with active admin_user_roles entries attempt to access their respective portals. The `/api/auth/trial-status` endpoint correctly returns `{ expired: false, paid: true }` for these users, but the TrialGuard component still triggers trial expiration flows.

**Formal Specification:**
```
FUNCTION isBugCondition_Trial(input)
  INPUT: input of type { userId: string, userRole: string }
  OUTPUT: boolean
  
  RETURN input.userRole IN ['Operations Manager', 'Support Agent', 'Super Admin', 'Admin', 'Affiliate Manager', 'Content Moderator']
         AND activeAdminRoleExists(input.userId)
         AND trialExpirationMessageDisplayed()
END FUNCTION
```

### Bug Condition - Operations Routing

The routing bug manifests when operations managers successfully authenticate via `/admin/login`. The login page correctly calls `/api/operations/set-session` (which sets both `ops_auth` and `pb_auth` cookies) and then navigates to `/operations` via `window.location.href = "/operations"`. However, users end up on `/dashboard` instead.

**Formal Specification:**
```
FUNCTION isBugCondition_Routing(input)
  INPUT: input of type { userRole: string, intendedDestination: string, actualDestination: string }
  OUTPUT: boolean
  
  RETURN input.userRole === 'Operations Manager'
         AND input.intendedDestination === '/operations'
         AND input.actualDestination === '/dashboard'
         AND loginSuccessful()
END FUNCTION
```

### Examples

**Trial Bypass Bug:**
- Operations manager logs in with valid credentials → sees "Your 14-day free trial has ended"
- Support agent accesses their portal → redirected to `/trial-expired`
- Admin user with active admin_user_roles entry → shown trial warning banner
- Fetch to `/api/auth/trial-status` returns `{ expired: false, paid: true }` but user still blocked

**Routing Bug:**
- Operations manager logs in via `/admin/login` → `window.location.href` set to `/operations` → user lands on `/dashboard`
- Both `ops_auth` and `pb_auth` cookies are properly set → routing still fails
- Support agents and regular admins navigate correctly to `/support` and `/admin/dashboard`

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Regular users with active trials (days remaining > 0) must continue to access dashboard without trial checks
- Regular users with expired trials (created > 14 days ago, plan_type = 'trial') must continue to be redirected to /trial-expired
- Regular users with paid subscriptions (plan_type = 'paid') must continue to access dashboard without trial checks
- Trial warning banner must continue to display for regular users with 7 or fewer days remaining
- Support agents must continue to be routed to /support portal
- Admin users must continue to be routed to /admin/dashboard

**Scope:**
All inputs involving regular users (those without active admin_user_roles entries) should be completely unaffected by this fix. This includes:
- Trial expiration checking for regular users
- Trial warning banner display for regular users
- Dashboard access control for regular users
- Navigation flows for support agents and regular admins

## Hypothesized Root Cause

Based on the bug description and code analysis, the most likely issues are:

### Bug 1: Trial Bypass

1. **Cache Invalidation Issue**: The TrialGuard component caches trial status in sessionStorage for 5 minutes. If a user gains admin_user_roles during an active session, the cached status may show them as a regular trial user.

2. **Race Condition**: The TrialGuard component may read from cache before the `/api/auth/trial-status` endpoint is called, using stale data that doesn't reflect the user's admin role.

3. **Flag Misinterpretation**: The TrialGuard component checks `data.expired` but may not be correctly interpreting the `data.paid` flag that indicates admin bypass.

### Bug 2: Operations Routing

1. **Dashboard Layout Interception**: Operations managers who successfully authenticate have `pb_auth` cookie set (for PocketBase SDK compatibility). When they navigate to `/operations`, the middleware allows passage, but the initial page load may briefly render through the dashboard layout hierarchy before the operations layout takes over, causing the TrialGuard component to intercept and redirect to `/dashboard`.

2. **Session Storage Interference**: The TrialGuard component's sessionStorage cache may contain trial status data from a previous session, causing incorrect redirection logic during the brief moment before the operations layout's authentication check completes.

3. **Double Navigation**: The login page uses `window.location.href = "/operations"` which causes a full page reload. During this reload, the authentication state may not be fully established when the TrialGuard component first runs, causing it to treat the user as a regular user and redirect to `/dashboard`.

## Correctness Properties

Property 1: Bug Condition - Staff Trial Bypass

_For any_ authenticated user where an active admin_user_roles entry exists (isBugCondition_Trial returns true), the TrialGuard component SHALL NOT display trial expiration messages, SHALL NOT redirect to /trial-expired, and SHALL allow immediate access to their respective portals without trial enforcement.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

Property 2: Bug Condition - Operations Portal Routing

_For any_ authenticated operations manager where the intended destination is /operations (isBugCondition_Routing context), the navigation SHALL complete successfully to /operations without interception or redirection to /dashboard.

**Validates: Requirements 2.5**

Property 3: Preservation - Regular User Trial Enforcement

_For any_ authenticated user where NO active admin_user_roles entry exists (NOT isBugCondition_Trial), the TrialGuard component SHALL produce exactly the same trial enforcement behavior as before the fix, including trial expiration checks, warning banners, and /trial-expired redirects.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

Property 4: Preservation - Non-Operations Portal Routing

_For any_ authenticated staff user where the intended destination is NOT /operations (support agents → /support, admins → /admin/dashboard), the navigation SHALL continue to work exactly as before the fix without any routing changes.

**Validates: Requirements 3.5, 3.6**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct:

**File**: `components/dashboard/trial-guard.tsx`

**Component**: `TrialGuard`

**Specific Changes**:

1. **Respect `paid` Flag**: Modify the trial status checking logic to recognize `data.paid === true` as a bypass condition
   - When `data.paid === true`, skip all trial enforcement logic
   - Do not display trial warning banner for paid/admin users
   - Do not redirect to /trial-expired for paid/admin users

2. **Cache Invalidation for Admin Users**: Update sessionStorage cache logic to include the `paid` flag
   - Store `paid` status in cached data
   - When reading from cache, respect the `paid` flag

3. **Early Exit for Portal Routes**: Add route detection to skip TrialGuard logic for portal routes
   - Check if current pathname starts with `/operations`, `/support`, or `/admin`
   - If so, render children immediately without trial checks
   - This prevents TrialGuard from interfering with portal-specific authentication

4. **Remove Unnecessary Cache Reads**: Since portal routes now bypass TrialGuard, remove cache reads that might contain stale regular-user data during operations portal navigation

### Implementation Details

The fix will modify `components/dashboard/trial-guard.tsx` to:

```typescript
// Add early exit for portal routes
if (pathname.startsWith('/operations') || pathname.startsWith('/support') || pathname.startsWith('/admin')) {
  setChecked(true);
  return;
}

// Respect the paid flag from trial-status response
if (data.paid === true) {
  setDaysLeft(null); // No trial days for paid/admin users
  setChecked(true);
  // Do not set trial expiration - admin users bypass
  return;
}
```

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate both bugs on unfixed code, then verify the fixes work correctly and preserve existing trial enforcement for regular users.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate both bugs BEFORE implementing the fix. Confirm or refute the root cause analysis. If we refute, we will need to re-hypothesize.

**Test Plan**: Write tests that simulate staff user authentication and navigation flows. Run these tests on the UNFIXED code to observe failures and understand the root causes.

**Test Cases**:

1. **Operations Manager Trial Bypass Test**: Create an operations manager user, authenticate, and verify that `/api/auth/trial-status` returns `{ expired: false, paid: true }` but TrialGuard still shows trial expiration (will fail on unfixed code)

2. **Support Agent Trial Bypass Test**: Create a support agent user, authenticate, and verify that trial expiration messages are displayed despite admin role (will fail on unfixed code)

3. **Admin User Trial Bypass Test**: Create an admin user with active admin_user_roles entry, authenticate, and verify that trial checks are incorrectly enforced (will fail on unfixed code)

4. **Operations Routing Test**: Authenticate as operations manager, navigate to `/operations`, and verify that user lands on `/dashboard` instead (will fail on unfixed code)

5. **SessionStorage Cache Test**: Authenticate as regular user (cache trial status), then upgrade to admin role, and verify that cached data causes trial enforcement despite new admin status (will fail on unfixed code)

**Expected Counterexamples**:
- Staff users with `paid: true` from trial-status endpoint are still shown trial expiration messages
- Operations managers are redirected to `/dashboard` when navigating to `/operations`
- Possible causes: TrialGuard not respecting `paid` flag, route interception by dashboard layout, stale sessionStorage cache

### Fix Checking

**Goal**: Verify that for all inputs where either bug condition holds, the fixed code produces the expected behavior.

**Pseudocode (Trial Bypass):**
```
FOR ALL user WHERE isBugCondition_Trial(user) DO
  result := TrialGuard_fixed.render(user)
  ASSERT NOT result.showsTrialExpiration
  ASSERT NOT result.redirectsToTrialExpired
  ASSERT result.allowsPortalAccess
END FOR
```

**Pseudocode (Operations Routing):**
```
FOR ALL user WHERE isBugCondition_Routing(user) DO
  result := navigateToOperations_fixed(user)
  ASSERT result.finalDestination === '/operations'
  ASSERT NOT result.redirectedToDashboard
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug conditions do NOT hold (regular users), the fixed code produces the same trial enforcement behavior as the original code.

**Pseudocode:**
```
FOR ALL user WHERE NOT isBugCondition_Trial(user) DO
  ASSERT TrialGuard_original(user).behavior = TrialGuard_fixed(user).behavior
END FOR

FOR ALL user WHERE NOT isBugCondition_Routing(user) DO
  ASSERT navigation_original(user).destination = navigation_fixed(user).destination
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across different user types and states
- It catches edge cases like users with exactly 7 days remaining, expired trials, paid subscriptions
- It provides strong guarantees that trial enforcement is unchanged for all non-staff users

**Test Plan**: Observe behavior on UNFIXED code first for regular users, then write property-based tests capturing that exact behavior.

**Test Cases**:

1. **Active Trial Preservation**: Observe that regular users with active trials (days > 0) can access dashboard on unfixed code, then verify this continues after fix

2. **Expired Trial Preservation**: Observe that regular users with expired trials are redirected to /trial-expired on unfixed code, then verify this continues after fix

3. **Paid User Preservation**: Observe that regular users with paid subscriptions access dashboard without trial checks on unfixed code, then verify this continues after fix

4. **Trial Warning Banner Preservation**: Observe that regular users with ≤7 days remaining see the warning banner on unfixed code, then verify this continues after fix

5. **Support/Admin Navigation Preservation**: Observe that support agents navigate to /support and admins to /admin/dashboard on unfixed code, then verify this continues after fix

### Unit Tests

- Test TrialGuard component with mock trial-status responses including `paid: true` flag
- Test TrialGuard component with different pathname values (/operations, /support, /admin, /dashboard)
- Test sessionStorage caching logic with admin user status
- Test navigation flow for operations manager login with ops_auth cookie presence
- Test edge cases: user with no admin_user_roles entry, user with inactive admin role, user with multiple active roles

### Property-Based Tests

- Generate random user states (trial days remaining, plan_type, admin_user_roles presence) and verify correct trial enforcement
- Generate random navigation flows and verify that operations users always reach /operations
- Generate random sessionStorage states and verify that admin users bypass trial checks regardless of cache
- Test that all non-admin user types continue to have trial enforcement across many scenarios

### Integration Tests

- Test full authentication flow: login as operations manager → verify navigation to /operations → verify no trial messages
- Test full authentication flow: login as support agent → verify navigation to /support → verify no trial messages
- Test full authentication flow: login as regular user with expired trial → verify redirect to /trial-expired
- Test trial warning banner display for regular users with ≤7 days remaining
- Test that upgrading a regular user to admin role immediately bypasses trial checks on next page load
