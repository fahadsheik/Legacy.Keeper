# Admin Death & Emergency Notifications Fix - Bugfix Design

## Overview

The system currently has an architectural inconsistency in how admin notifications are created for death incidents versus emergency access requests. Death incidents correctly use PocketBase's `notifications` collection (via `app/actions/legacy-protocol.ts`), while emergency requests incorrectly attempt to use a non-existent Supabase `internal_notifications` table (via `app/api/emergency/submit/route.ts`). This causes emergency notifications to fail silently, preventing admins from being alerted about urgent emergency access requests.

The fix will standardize both notification flows to use PocketBase's `notifications` collection, ensuring consistency and reliability. The fire-and-forget pattern will be maintained so notification failures don't break emergency request submission.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug - when emergency access requests are submitted and the system attempts to create admin notifications
- **Property (P)**: The desired behavior - admin notifications should be created in PocketBase's `notifications` collection (consistent with death incident notifications)
- **Preservation**: Existing death incident notification behavior, emergency request creation, and email notifications that must remain unchanged by the fix
- **PocketBase notifications collection**: The primary notification system used by the main application, stored in PocketBase database
- **Supabase internal_notifications table**: A non-existent table that the emergency endpoint incorrectly attempts to use
- **admin_user_roles**: PocketBase collection that tracks which users have admin permissions
- **emergency_requests**: Supabase table that stores emergency access request records
- **Fire-and-forget pattern**: Notification operations that log errors but don't fail the main request if they fail

## Bug Details

### Bug Condition

The bug manifests when an emergency access request is submitted via `/api/emergency/submit`. The endpoint attempts to create admin notifications by inserting records into a Supabase `internal_notifications` table that doesn't exist or isn't being read by the admin dashboard. This insertion fails silently (caught by try-catch), and admins never receive in-app notifications about the emergency request.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type EmergencyRequestSubmission
  OUTPUT: boolean
  
  RETURN input.endpoint = "/api/emergency/submit"
         AND input.creates_emergency_request = true
         AND input.attempts_notification_creation = true
         AND notification_target_table = "internal_notifications" (Supabase)
         AND notification_not_visible_to_admins = true
END FUNCTION
```

### Examples

- **Emergency Request Submitted**: User submits emergency access request for deceased account owner → Emergency request created successfully → System attempts to insert into Supabase `internal_notifications` → Insertion fails silently → Admins see no notification in their dashboard
- **Death Incident Reported**: Trustee reports death incident via Legacy Protocol → System creates notification in PocketBase `notifications` collection → Admins see notification in their dashboard (works correctly)
- **Emergency Request with Multiple Admins**: Emergency request submitted → System queries `admin_user_roles` to find admins with emergency permissions → Attempts to create notifications for each admin in Supabase table → All notifications fail → No admins are notified
- **Edge Case - No Admin Roles**: Emergency request submitted when no admin users exist → Notification creation skipped gracefully → Emergency request still created successfully (expected behavior)

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Death incident notifications must continue to be created in PocketBase's `notifications` collection
- Emergency request records must continue to be created in the `emergency_requests` Supabase table
- Email notifications to the operations team must continue to be sent for emergency requests
- Emergency request submission must continue to succeed even if notification creation fails (fire-and-forget pattern)
- Admin permission checking via `admin_user_roles` must continue to work as before
- The notification data structure (user_id, type, title, message, priority, link, is_read, created_at) must remain consistent

**Scope:**
All inputs that do NOT involve emergency request submission should be completely unaffected by this fix. This includes:
- Death incident notification creation (already working correctly)
- Trustee notifications for Legacy Protocol events
- Nominee notifications for access requests
- All other notification types in the system
- Emergency request email notifications (separate from in-app notifications)

## Hypothesized Root Cause

Based on the bug description and code analysis, the root cause is:

1. **Incorrect Database Target**: The `/api/emergency/submit/route.ts` endpoint uses a Supabase client and attempts to insert into `internal_notifications` table, which either doesn't exist in the Supabase schema or isn't being read by the admin dashboard notification system.

2. **Architectural Inconsistency**: The emergency endpoint was likely developed separately from the Legacy Protocol system and used Supabase (since emergency_requests are in Supabase) without realizing that notifications should use PocketBase.

3. **Silent Failure**: The notification creation is wrapped in try-catch with only console.error logging, so the failure goes unnoticed in production. The fire-and-forget pattern (intentional for resilience) masks the underlying issue.

4. **Missing Integration**: The admin dashboard likely reads notifications from PocketBase's `notifications` collection (consistent with how death incidents work), so even if the Supabase insertion succeeded, admins wouldn't see the notifications.

## Correctness Properties

Property 1: Bug Condition - Emergency Notifications Use PocketBase

_For any_ emergency access request submission where admin users with emergency permissions exist, the fixed endpoint SHALL create admin notifications in PocketBase's `notifications` collection (not Supabase's internal_notifications table), making the notifications visible in the admin dashboard.

**Validates: Requirements 2.1, 2.2, 2.3**

Property 2: Preservation - Death Incident Notifications Unchanged

_For any_ death incident report submitted via the Legacy Protocol, the system SHALL continue to create notifications in PocketBase's `notifications` collection exactly as before, preserving the existing working notification flow.

**Validates: Requirements 3.1**

Property 3: Preservation - Fire-and-Forget Pattern Maintained

_For any_ emergency request submission where notification creation fails (PocketBase unavailable, network error, etc.), the system SHALL log the error but SHALL NOT fail the emergency request submission, preserving the fire-and-forget resilience pattern.

**Validates: Requirements 2.4, 3.5**

Property 4: Preservation - Email Notifications Unchanged

_For any_ emergency request submission, the system SHALL continue to send email notifications to the operations team exactly as before, independent of in-app notification success or failure.

**Validates: Requirements 3.2**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct:

**File**: `app/api/emergency/submit/route.ts`

**Function**: `POST` (emergency request submission handler)

**Specific Changes**:

1. **Import PocketBase Client**: Add import for `getAuthenticatedPocketBase` from `@/lib/pocketbase/client` at the top of the file

2. **Replace Supabase Notification Logic**: Replace the section that queries `admin_user_roles` from Supabase and inserts into `internal_notifications` with PocketBase-based notification creation

3. **Use PocketBase for Admin Role Query**: Query `admin_user_roles` collection from PocketBase instead of Supabase (consistent with Legacy Protocol pattern)

4. **Use PocketBase for Notification Creation**: Create notifications in PocketBase's `notifications` collection instead of Supabase's `internal_notifications` table

5. **Maintain Fire-and-Forget Pattern**: Keep the try-catch wrapper with console.error logging to ensure notification failures don't break emergency request submission

6. **Match Notification Structure**: Ensure the notification structure matches the pattern used by death incidents:
   - `user_id`: Admin user ID from `admin_user_roles`
   - `title`: "New Emergency Access Request" (or similar)
   - `message`: Descriptive message with requester name, owner name, and request type
   - `type`: "alert" (consistent with Legacy Protocol notifications)
   - `is_read`: false
   - `data`: JSON object with relevant context (protocolId equivalent, requester info, etc.)

7. **Permission Filtering**: Maintain the existing logic that filters admins based on emergency permissions (`permissions.all === true` or `permissions.emergency.includes('read')`)

### Implementation Pattern

The fix should follow the exact pattern used in `app/actions/legacy-protocol.ts` for the `reportIncident` function (lines 117-145):

```typescript
// Query admin_user_roles from PocketBase
const adminRoles = await pb.collection("admin_user_roles").getFullList()

// Create notification for each admin
for (const adminRole of adminRoles) {
  try {
    await pb.collection("notifications").create({
      user_id: adminRole.user_id,
      title: "...",
      message: "...",
      type: "alert",
      is_read: false,
      data: { ... }
    })
  } catch (notifErr: any) {
    console.error("[emergency/submit] Failed to create notification for admin:", adminRole.user_id, notifErr)
    // Non-fatal — continue
  }
}
```

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on unfixed code (emergency notifications not appearing in admin dashboard), then verify the fix works correctly and preserves existing behavior (death notifications, email notifications, fire-and-forget pattern).

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm that emergency notifications are not being created in PocketBase and that death notifications are working correctly.

**Test Plan**: Submit emergency requests via the `/api/emergency/submit` endpoint on UNFIXED code and verify that:
1. Emergency requests are created successfully in Supabase
2. Notification creation attempts fail (check console logs for errors)
3. No notifications appear in PocketBase's `notifications` collection for admins
4. Admins do not see emergency notifications in their dashboard

Then verify death incidents work correctly:
1. Report death incident via Legacy Protocol
2. Verify notifications ARE created in PocketBase's `notifications` collection
3. Verify admins CAN see death notifications in their dashboard

**Test Cases**:
1. **Emergency Request - Single Admin**: Submit emergency request when one admin exists with emergency permissions (will fail to create notification on unfixed code)
2. **Emergency Request - Multiple Admins**: Submit emergency request when multiple admins exist (will fail to create notifications for all admins on unfixed code)
3. **Death Incident - Baseline**: Report death incident to confirm notifications work correctly (should succeed on unfixed code)
4. **Emergency Request - No Admins**: Submit emergency request when no admin users exist (should handle gracefully on both unfixed and fixed code)

**Expected Counterexamples**:
- Emergency notifications are not created in PocketBase's `notifications` collection
- Console logs show errors attempting to insert into Supabase `internal_notifications` table
- Admins do not see emergency notifications in their dashboard
- Death notifications work correctly, demonstrating the architectural inconsistency

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds (emergency request submissions), the fixed function creates notifications in PocketBase's `notifications` collection.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := submitEmergencyRequest_fixed(input)
  ASSERT result.emergency_request_created = true
  ASSERT result.notifications_created_in_pocketbase = true
  ASSERT result.notifications_visible_to_admins = true
END FOR
```

**Test Cases**:
1. **Emergency Request - Single Admin**: Submit emergency request → Verify notification created in PocketBase → Verify admin sees notification
2. **Emergency Request - Multiple Admins**: Submit emergency request → Verify notifications created for all admins with emergency permissions → Verify all admins see notifications
3. **Emergency Request - Permission Filtering**: Submit emergency request with mixed admin permissions → Verify only admins with emergency permissions receive notifications
4. **Emergency Request - Notification Content**: Verify notification contains correct title, message, priority, link, and data fields

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold (death incidents, email notifications, fire-and-forget behavior), the fixed function produces the same result as the original function.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT originalBehavior(input) = fixedBehavior(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across the input domain
- It catches edge cases that manual unit tests might miss
- It provides strong guarantees that behavior is unchanged for all non-emergency-notification inputs

**Test Plan**: Observe behavior on UNFIXED code first for death incidents and email notifications, then write property-based tests capturing that behavior.

**Test Cases**:
1. **Death Incident Preservation**: Report death incident on fixed code → Verify notifications still created in PocketBase → Verify notification structure unchanged → Verify admins still see notifications
2. **Email Notification Preservation**: Submit emergency request on fixed code → Verify operations team email still sent → Verify email content unchanged
3. **Fire-and-Forget Preservation**: Submit emergency request when PocketBase is unavailable → Verify emergency request still created successfully → Verify error logged but request not failed
4. **Emergency Request Creation Preservation**: Submit emergency request on fixed code → Verify emergency_requests record still created in Supabase with same structure

### Unit Tests

- Test emergency notification creation for single admin with emergency permissions
- Test emergency notification creation for multiple admins with emergency permissions
- Test permission filtering (admins without emergency permissions should not receive notifications)
- Test notification structure matches expected format (user_id, title, message, type, is_read, data)
- Test fire-and-forget behavior when PocketBase notification creation fails
- Test death incident notification creation remains unchanged
- Test email notification sending remains unchanged

### Property-Based Tests

- Generate random emergency request payloads and verify notifications are created in PocketBase for all valid requests
- Generate random admin permission configurations and verify only admins with emergency permissions receive notifications
- Generate random failure scenarios (PocketBase unavailable, network errors) and verify emergency requests still succeed
- Generate random death incident scenarios and verify notifications continue to work correctly

### Integration Tests

- Test full emergency request flow: submit request → verify request created → verify notifications created → verify admins see notifications in dashboard
- Test full death incident flow: report incident → verify notifications created → verify admins see notifications (baseline comparison)
- Test mixed scenario: submit emergency request and report death incident → verify both notification types appear correctly in admin dashboard
- Test admin dashboard notification display: verify emergency notifications appear with correct priority, link, and content
