# Internal Notifications System

## Overview
This system ensures that existing users in the platform receive in-app notifications when they are invited as nominees or trustees, in addition to email notifications.

## Key Features

1. **Dual Notification System**: Email + In-app notifications
2. **User Detection**: Automatically checks if invitee is an existing user
3. **Role-Based Notifications**: Different notification types for nominees, trustees, and admins
4. **Action Links**: Direct links to accept/reject invitations
5. **Status Updates**: Notifications for acceptance/rejection of invitations

## Architecture

### Core Components

**File**: `app/actions/internal-notifications.ts`

This file contains all internal notification functions:

- `createInternalNotification()` - Base function to create notifications
- `getUserByEmail()` - Check if user exists in system
- `notifyNomineeInvitation()` - Send nominee invitation notification
- `notifyTrusteeInvitation()` - Send trustee invitation notification
- `notifyInvitationAccepted()` - Notify when invitation is accepted
- `notifyInvitationRejected()` - Notify when invitation is rejected
- `notifyTrusteeAccessRequest()` - Notify trustee about access requests
- `notifyAdminAccessRequest()` - Notify admin about access requests
- `notifyNomineesAccessGranted()` - Notify nominees when access is granted

### Integration Points

#### 1. Nominee Invitations

**File**: `app/actions/nominees.ts`

When a nominee is added:
```typescript
// Check if user exists and send internal notification
const { notifyNomineeInvitation } = await import("./internal-notifications")
await notifyNomineeInvitation({
  nomineeEmail: email,
  nomineeName: name,
  nomineeId: nominee.id,
  inviterName: user.name || user.email,
  invitationToken,
})

// Also send email
await sendInvitationEmail({...})
```

#### 2. Trustee Invitations

**File**: `app/actions/trustees.ts`

When a trustee is added:
```typescript
// Check if user exists and send internal notification
const { notifyTrusteeInvitation } = await import("./internal-notifications")
await notifyTrusteeInvitation({
  trusteeEmail: email,
  trusteeName: name,
  trusteeId: data.id,
  inviterName: user.name || user.email,
  invitationToken,
  approvalType,
})

// Also send email
await sendTrusteeInvitationEmail({...})
```

#### 3. Invitation Responses

When invitations are accepted/rejected:
```typescript
// On acceptance
const { notifyInvitationAccepted } = await import("./internal-notifications")
await notifyInvitationAccepted({
  inviterUserId: trustee.user_id,
  acceptedByName: trustee.name,
  acceptedByEmail: trustee.email,
  role: "trustee", // or "nominee"
  recordId: trustee.id,
})

// On rejection
const { notifyInvitationRejected } = await import("./internal-notifications")
await notifyInvitationRejected({
  inviterUserId: trustee.user_id,
  rejectedByName: trustee.name,
  rejectedByEmail: trustee.email,
  role: "trustee", // or "nominee"
  recordId: trustee.id,
  reason: "Optional reason",
})
```

#### 4. Access Request Notifications

**File**: `app/actions/nominee-access-requests.ts`

When access requests are created/approved:
```typescript
// Notify trustee
const { notifyTrusteeAccessRequest } = await import("./internal-notifications")
await notifyTrusteeAccessRequest({
  trusteeUserId,
  collectionName,
  recordId,
  requestId,
  ownerName,
})

// Notify admin
const { notifyAdminAccessRequest } = await import("./internal-notifications")
await notifyAdminAccessRequest({
  adminUserId,
  collectionName,
  recordId,
  requestId,
  ownerName,
  trusteeName,
})

// Notify nominees
const { notifyNomineesAccessGranted } = await import("./internal-notifications")
await notifyNomineesAccessGranted({
  ownerUserId,
  collectionName,
  recordId,
})
```

## Notification Types

### 1. `invitation_received`
- Sent when user is invited as nominee or trustee
- Contains invitation link and token
- Includes inviter information

### 2. `role_assigned`
- Sent when invitation is accepted
- Confirms role assignment
- Includes acceptor information

### 3. `alert`
- Sent when invitation is rejected
- May include rejection reason
- Notifies inviter of rejection

### 4. `access_request`
- Sent to trustees/admins for approval requests
- Contains action URL
- Includes request details

### 5. `access_granted`
- Sent to nominees when access is approved
- Contains view URL
- Specifies collection/record

## Database Schema

### Notifications Table
```sql
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  data TEXT, -- JSON string
  created_at TEXT,
  created TEXT
);
```

### Notification Data Structure
```typescript
{
  invitationLink?: string,
  nomineeId?: string,
  trusteeId?: string,
  inviterName?: string,
  invitationToken?: string,
  role?: "nominee" | "trustee",
  approvalType?: string,
  requestId?: string,
  collectionName?: string,
  recordId?: string,
  ownerName?: string,
  trusteeName?: string,
  actionUrl?: string,
  viewUrl?: string,
  action?: "accepted" | "rejected",
  reason?: string
}
```

## User Flow

### For Existing Users (Nominee/Trustee)

1. **Invitation Sent**
   - User A invites User B as nominee/trustee
   - System checks if User B exists (by email)
   - If exists: Create internal notification + send email
   - If not exists: Send email only

2. **User B Logs In**
   - Sees notification bell with unread count
   - Clicks to view notifications
   - Sees invitation with action buttons

3. **User B Responds**
   - Clicks "Accept" or "Reject" in notification
   - Redirected to onboarding/confirmation page
   - Notification marked as read
   - User A receives notification of response

### For New Users (Not in System)

1. **Invitation Sent**
   - User A invites external person
   - System checks email - not found
   - Send email only (no internal notification)

2. **Person Registers**
   - Clicks email link
   - Completes registration
   - Automatically assigned role
   - Can now receive internal notifications

## Implementation Checklist

### Already Implemented ✅
- [x] Core notification functions
- [x] User existence checking
- [x] Nominee invitation notifications
- [x] Trustee invitation notifications
- [x] Acceptance/rejection notifications
- [x] Access request notifications
- [x] Integration with nominees.ts (partial)
- [x] Integration with trustees.ts (partial)

### To Complete 🔄
- [ ] Update all notification creation calls in trustees.ts to use internal-notifications.ts
- [ ] Add notification badge to header/navbar
- [ ] Create notification dropdown component
- [ ] Add notification preferences page
- [ ] Add notification sound/toast alerts
- [ ] Add "Mark all as read" functionality
- [ ] Add notification filtering by type
- [ ] Add notification search
- [ ] Add notification archiving
- [ ] Add email digest for notifications

## Testing

### Test Scenarios

1. **Existing User as Nominee**
   - Create user A and user B
   - User A invites user B as nominee
   - Verify user B receives internal notification
   - Verify user B receives email
   - User B accepts invitation
   - Verify user A receives acceptance notification

2. **Existing User as Trustee**
   - Create user A and user B
   - User A invites user B as trustee
   - Verify user B receives internal notification
   - Verify user B receives email
   - User B rejects invitation
   - Verify user A receives rejection notification

3. **New User Invitation**
   - User A invites external email
   - Verify no internal notification created
   - Verify email sent
   - External user registers
   - Verify role assigned on registration

4. **Access Request Flow**
   - User A creates restricted entry
   - Trustee creates access request
   - Verify trustee receives confirmation
   - Verify admin receives notification
   - Admin approves
   - Verify nominees receive notification

## API Reference

### createInternalNotification
```typescript
await createInternalNotification({
  userId: string,
  title: string,
  message: string,
  type: "invitation_received" | "role_assigned" | "access_granted" | "access_request" | "system" | "alert",
  data?: Record<string, any>
})
```

### getUserByEmail
```typescript
const { exists, userId, user } = await getUserByEmail(email: string)
```

### notifyNomineeInvitation
```typescript
await notifyNomineeInvitation({
  nomineeEmail: string,
  nomineeName: string,
  nomineeId: string,
  inviterName: string,
  invitationToken: string
})
```

### notifyTrusteeInvitation
```typescript
await notifyTrusteeInvitation({
  trusteeEmail: string,
  trusteeName: string,
  trusteeId: string,
  inviterName: string,
  invitationToken: string,
  approvalType: string
})
```

### notifyInvitationAccepted
```typescript
await notifyInvitationAccepted({
  inviterUserId: string,
  acceptedByName: string,
  acceptedByEmail: string,
  role: "nominee" | "trustee",
  recordId: string
})
```

### notifyInvitationRejected
```typescript
await notifyInvitationRejected({
  inviterUserId: string,
  rejectedByName: string,
  rejectedByEmail: string,
  role: "nominee" | "trustee",
  recordId: string,
  reason?: string
})
```

## Best Practices

1. **Always check user existence** before creating internal notifications
2. **Never fail the main operation** if notification creation fails (use try-catch)
3. **Include action URLs** in notification data for easy navigation
4. **Keep messages concise** but informative
5. **Use appropriate notification types** for filtering and organization
6. **Clean up notifications** when related records are deleted
7. **Revalidate paths** after creating notifications to update UI
8. **Log errors** but don't expose them to users

## Troubleshooting

### Notifications not appearing
- Check if user exists in system (getUserByEmail)
- Verify notification was created in database
- Check notification type matches expected
- Ensure revalidatePath is called

### Duplicate notifications
- Check if notification creation is called multiple times
- Verify no duplicate event handlers
- Check for race conditions in async code

### Notifications not marked as read
- Verify markNotificationAsRead is called
- Check user permissions
- Ensure notification ID is correct

## Future Enhancements

- [ ] Real-time notifications using WebSockets
- [ ] Push notifications for mobile
- [ ] Notification grouping/threading
- [ ] Notification templates
- [ ] Notification scheduling
- [ ] Notification analytics
- [ ] Multi-language support
- [ ] Rich media notifications (images, videos)
- [ ] Notification actions (quick reply, snooze)
- [ ] Notification priority levels
