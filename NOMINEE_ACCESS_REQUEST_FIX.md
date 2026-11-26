# Nominee Access Request Approval System - Fixed

## Overview
The nominee access request approval feature allows nominees to request access to specific sections of user data, and trustees can approve or reject these requests.

## How It Works

### 1. Nominee Requests Access
- **Location**: Nominee dashboard (when they don't have access to certain sections)
- **Component**: `components/dashboard/permission-required-client.tsx`
- **Flow**:
  1. Nominee sees sections they don't have access to
  2. They select which sections they want access to
  3. They can add an optional message explaining why
  4. Click "Request Access" button
  5. Request is sent to `/api/request-access`

### 2. Request is Created
- **API**: `app/api/request-access/route.ts`
- **Process**:
  1. Looks up the nominee by email
  2. Finds the trustee assigned to the user
  3. Creates a notification in the `notifications` table with:
     - `type: "nominee_request"`
     - `user_id`: Trustee's user ID (or owner's ID if trustee hasn't registered)
     - `data`: Contains nominee info, requested sections, and message
  4. Returns success to nominee

### 3. Trustee Views Requests
- **Location**: Trustee Hub → Approval Tab
- **Component**: `components/dashboard/trustee-hub-content.tsx`
- **API**: `app/api/trustee-pending-requests/route.ts`
- **Display**:
  - Shows pending requests in two places:
    1. **Notifications Tab**: All notifications including access requests
    2. **Approval Tab → Pending Access Requests**: Dedicated section for unread access requests
  - Each request shows:
    - Nominee name and email
    - Requested sections (as colored badges)
    - Optional message from nominee
    - Time ago
    - Approve/Reject buttons

### 4. Trustee Approves/Rejects
- **API**: `app/api/nominee-request-action/route.ts`
- **Process**:
  1. Trustee clicks Approve or Reject
  2. If **Approved**:
     - Merges requested sections into nominee's `access_categories`
     - Creates a notification for the nominee confirming access granted
     - Marks the trustee notification as read
  3. If **Rejected**:
     - Simply marks the notification as read
  4. UI shows confirmation (green checkmark for approved, red X for rejected)
  5. After 1.2 seconds, refreshes the list

## Fixes Applied

### 1. Enhanced UI/UX in Trustee Hub
**File**: `components/dashboard/trustee-hub-content.tsx`

**Changes**:
- Improved visual design of pending requests section
- Added better spacing and borders
- Enhanced avatar styling (now uses brand color #0a2642)
- Added timestamp display for each request
- Improved button styling and loading states
- Added descriptive text explaining the pending requests section
- Better color coding for approval/rejection states

### 2. Better Loading States
**Files**: 
- `components/dashboard/permission-required-client.tsx`
- `components/dashboard/permission-required.tsx`

**Changes**:
- Added loading prop to PermissionRequired component
- Button shows "Sending Request..." when loading
- Button is disabled during request submission
- Improved toast messages with clearer descriptions
- Better error handling with specific error messages

### 3. Improved Feedback Messages
**File**: `components/dashboard/permission-required-client.tsx`

**Changes**:
- Success message: "✓ Request Sent Successfully" with description
- Error messages are more specific:
  - "Nominee email not found" for missing email
  - "Failed to Send Request" for API errors
  - "Network Error" for connection issues

## Testing the Feature

### As a Nominee:
1. Log in as a nominee (switch role to "Nominee" in top-right dropdown)
2. Navigate to a section you don't have access to
3. You'll see the "Permission Required for Access" screen
4. Select the sections you want access to
5. Add an optional message
6. Click "Request Access"
7. You should see a success toast: "✓ Request Sent Successfully"

### As a Trustee:
1. Log in as a trustee (or access trustee hub via invitation link)
2. Go to the "Approval" tab
3. Scroll down to see "Pending Access Requests" section
4. Each request shows:
   - Nominee identity (name, email, avatar)
   - Requested sections (blue badges)
   - Optional message
   - Time ago
5. Click "Approve" or "Reject"
6. Button shows loading state ("Approving..." or "Rejecting...")
7. After action, see confirmation (green "Approved" or red "Rejected")
8. Request disappears from list after refresh

### As a Nominee (After Approval):
1. Check notifications - you should see "Access Granted" notification
2. Navigate to the previously restricted section
3. You should now have access to view the data

## Database Schema

### notifications table
```
- id: string
- user_id: string (trustee's user ID or owner's ID)
- title: string
- message: string
- type: string ("nominee_request")
- is_read: boolean
- created: datetime
- data: json {
    nomineeId: string
    nomineeName: string
    nomineeEmail: string
    nomineeToken: string
    requestedSections: string[]
    ownerId: string
    trusteeId: string
    trusteeEmail: string
    storedForOwner: boolean
  }
```

### nominees table
```
- id: string
- user_id: string
- name: string
- email: string
- access_categories: string[] (updated when approved)
- status: string
- invitation_token: string
```

## Key Files

### Frontend Components
- `components/dashboard/permission-required.tsx` - UI for requesting access
- `components/dashboard/permission-required-client.tsx` - Client wrapper with API calls
- `components/dashboard/trustee-hub-content.tsx` - Trustee approval interface

### API Routes
- `app/api/request-access/route.ts` - Creates access request
- `app/api/nominee-request-action/route.ts` - Handles approve/reject
- `app/api/trustee-pending-requests/route.ts` - Fetches pending requests

## Common Issues & Solutions

### Issue: Trustee doesn't see requests
**Solution**: 
- Check if trustee has registered an account
- If not registered, notifications are stored under owner's ID with `storedForOwner: true`
- The API handles both cases automatically

### Issue: Nominee doesn't receive confirmation
**Solution**:
- Check if nominee has a user account (registered)
- Notification is only sent if nominee has a user account
- This is non-fatal - the access is still granted

### Issue: Request appears in both Notifications and Pending Requests
**Solution**:
- This is expected behavior
- Notifications tab shows all notifications
- Pending Requests section shows only unread access requests
- Once handled, it disappears from Pending Requests but stays in Notifications (marked as read)

## Future Enhancements

1. **Email Notifications**: Send email to trustee when new request arrives
2. **Bulk Actions**: Allow trustee to approve/reject multiple requests at once
3. **Request History**: Show history of all requests (approved/rejected) with timestamps
4. **Expiry**: Auto-reject requests after a certain time period
5. **Partial Approval**: Allow trustee to approve only some of the requested sections
