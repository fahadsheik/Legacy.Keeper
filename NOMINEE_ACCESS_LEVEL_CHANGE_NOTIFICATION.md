# Nominee Access Level Change Notification

## Feature
When a user edits a nominee and changes their access level from "After Death" to "Immediate", the system automatically:
1. Sends an email notification to the nominee
2. Creates an internal notification in the nominee's account (if they have one)

## Implementation

### File: `app/actions/nominees.ts`

**Function**: `updateNominee()`

**Logic Added**:
```typescript
// Detect access level change
const accessLevelChanged = 
  currentNominee.access_level === "after_death" && 
  accessLevel === "immediate"

// If changed to immediate, notify the nominee
if (accessLevelChanged) {
  // 1. Create internal notification (if nominee has account)
  // 2. Send email notification
}
```

## How It Works

### Scenario: User Changes Access Level

1. **User Action**:
   - Opens Edit Nominee modal
   - Changes access timing from "After Death" to "Immediate Access"
   - Clicks "Update"

2. **System Detection**:
   - `updateNominee()` compares old and new access levels
   - Detects change: `after_death` → `immediate`

3. **Internal Notification** (if nominee has account):
   - Creates notification in `notifications` table
   - Type: `access_granted`
   - Title: "Access Granted - Immediate Access"
   - Message: "{Owner} has granted you immediate access to their information. You can now view all shared data."
   - Data includes: nomineeId, ownerName, ownerId, accessLevel

4. **Email Notification**:
   - Sends professional email to nominee
   - Subject: "Access Granted - Immediate Access to Information"
   - Includes:
     - Personalized greeting
     - Information about access change
     - Blue highlighted box: "✓ You now have immediate access"
     - "View Shared Information" button
     - Platform description
     - Professional footer

## Email Template

### Subject
```
Access Granted - Immediate Access to Information
```

### Content Structure
```
┌─────────────────────────────────────┐
│  Legacy Keeper (Header)             │
├─────────────────────────────────────┤
│                                     │
│  Access Granted - Immediate Access  │
│                                     │
│  Hello {Nominee Name},              │
│                                     │
│  {Owner Name} has updated your      │
│  access level to Immediate Access.  │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ ✓ You now have immediate      │ │
│  │   access to all shared info   │ │
│  └───────────────────────────────┘ │
│                                     │
│  You can view the shared            │
│  information by logging in.         │
│                                     │
│  [View Shared Information] Button   │
│                                     │
│  ─────────────────────────────────  │
│  What is Legacy Keeper?             │
│  (Platform description)             │
│                                     │
├─────────────────────────────────────┤
│  © 2025 Legacy Keeper               │
└─────────────────────────────────────┘
```

## Notification Details

### Internal Notification
```json
{
  "user_id": "nominee_user_id",
  "title": "Access Granted - Immediate Access",
  "message": "{Owner} has granted you immediate access to their information. You can now view all shared data.",
  "type": "access_granted",
  "is_read": false,
  "data": {
    "nomineeId": "nominee_id",
    "ownerName": "Owner Name",
    "ownerId": "owner_id",
    "accessLevel": "immediate"
  }
}
```

### Email Notification
- **To**: Nominee's email
- **From**: Legacy Keeper (via configured mailer)
- **Template**: Professional HTML email with branding
- **CTA**: "View Shared Information" button → `/nominee-view`

## User Experience

### For the Owner (User)
1. Edit nominee
2. Change access level to "Immediate"
3. Click "Update"
4. See success message: "Nominee updated"
5. Nominee is immediately notified

### For the Nominee
1. Receives email notification
2. Sees internal notification (if logged in)
3. Can click "View Shared Information" to access data
4. Has immediate access to all shared categories

## Edge Cases Handled

### 1. Nominee Without Account
- ✅ Email sent successfully
- ✅ No internal notification (user doesn't exist)
- ✅ Update succeeds without error

### 2. Email Delivery Failure
- ✅ Error logged but not thrown
- ✅ Update still succeeds
- ✅ User sees success message
- ✅ Non-fatal error handling

### 3. Notification Creation Failure
- ✅ Error logged but not thrown
- ✅ Update still succeeds
- ✅ Email still sent (if possible)
- ✅ Non-fatal error handling

### 4. No Access Level Change
- ✅ No notifications sent
- ✅ Normal update flow
- ✅ No unnecessary emails

### 5. Change from Immediate to After Death
- ✅ No notifications sent
- ✅ Only triggers on after_death → immediate
- ✅ Prevents spam

## Testing Checklist

- [ ] Edit nominee with "After Death" access
- [ ] Change to "Immediate Access"
- [ ] Click "Update"
- [ ] Verify success message appears
- [ ] Check nominee's email inbox
- [ ] Verify email received with correct content
- [ ] Login as nominee (if they have account)
- [ ] Check notifications bell
- [ ] Verify internal notification appears
- [ ] Click "View Shared Information" in email
- [ ] Verify redirects to `/nominee-view`
- [ ] Verify nominee can access shared data

## Error Handling

### Email Sending Errors
```typescript
try {
  await sendMail({ ... })
} catch (notificationError) {
  console.error("Error sending access granted notification:", notificationError)
  // Non-fatal - don't fail the update
}
```

### Notification Creation Errors
```typescript
try {
  await pb.collection("notifications").create({ ... })
} catch {
  // Non-fatal - continue with email
}
```

## Security Considerations

1. **Authorization**: Only the owner can update their nominees
2. **Validation**: Access level must be valid value
3. **Email Privacy**: Only nominee receives notification
4. **Data Integrity**: Update succeeds even if notification fails
5. **Audit Trail**: Change is logged in database

## Future Enhancements

1. **Change History**: Track all access level changes with timestamps
2. **Bulk Updates**: Change access level for multiple nominees at once
3. **Scheduled Changes**: Schedule access level changes for future dates
4. **Revocation Notification**: Notify when access is revoked (immediate → after_death)
5. **SMS Notification**: Optional SMS notification for critical changes
6. **In-App Toast**: Show real-time notification to nominee if they're online

## Related Files

- `app/actions/nominees.ts` - Main logic
- `components/nominees/edit-nominee-modal.tsx` - UI for editing
- `lib/mailer.ts` - Email sending utility
- `app/nominee-view/page.tsx` - Nominee dashboard

## Status
✅ **IMPLEMENTED** - Access level change notifications working
