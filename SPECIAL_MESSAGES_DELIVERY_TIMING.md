# Special Messages - Delivery Timing & Viewing System ✅

## Overview
Users can now send special messages with three delivery timing options:
1. **Immediate** - Send right away
2. **Scheduled** - Send at a specific date/time
3. **After Death** - Send after trustee confirms death

Internal users (nominees with accounts) view messages in-app, while external recipients receive full messages via email.

## Features Implemented

### 1. Delivery Timing Options

#### Immediate Delivery
- Message sent as soon as user submits the form
- Recipients receive notification immediately
- Internal users get notification + link to view in app
- External users get full message in email

#### Scheduled Delivery
- User selects specific date and time
- Message stored until scheduled time
- Cron job checks every hour for due messages
- Delivers automatically at scheduled time
- Validation ensures date is in the future

#### After Death Delivery
- Message stored until trustee confirms death
- Only delivered after death confirmation
- Existing workflow maintained
- Most secure option for sensitive messages

### 2. Internal vs External User Experience

#### Internal Users (Nominees with Accounts)
**Email Notification**:
- Subject: "New Special Message from [Sender]"
- Brief notification with "View Message" button
- Button links to in-app viewer
- Creates internal notification in dashboard

**In-App Viewer**:
- Beautiful card-based layout
- Message text in formatted box
- Voice note player with controls
- Attachment download button
- Sender information displayed
- Delivery timing info shown
- Responsive design

**Benefits**:
- Secure viewing within authenticated session
- Better user experience
- Integrated with notification system
- Can access anytime from dashboard

#### External Users (Email-Only Recipients)
**Email Content**:
- Subject: "Special Message from [Sender]"
- Full message text in email body
- Voice note link with green button
- Attachment link with blue button
- Professional email template
- No account required

**Benefits**:
- No login required
- Immediate access
- Works for anyone with email
- Simple and straightforward

### 3. Database Schema Updates

**New Fields**:
```sql
scheduled_date TEXT -- ISO datetime for scheduled delivery
external_emails TEXT -- JSON array of external email addresses
```

**Updated Constraint**:
```sql
delivery_trigger CHECK IN ('immediate', 'after_death', 'scheduled')
```

### 4. Form Component Updates

**File**: `components/special-messages/special-message-form.tsx`

**New UI Elements**:
- Radio group for delivery timing selection
- Date/time picker for scheduled delivery (appears when "scheduled" selected)
- Contextual alerts explaining each option
- Validation for scheduled date (must be future)
- State management for timing options

**Validation**:
- At least one recipient required
- Scheduled date required if "scheduled" selected
- Scheduled date must be in future
- Email format validation
- File size limits enforced

### 5. Server Actions

**File**: `app/actions/special-messages.ts`

**New Functions**:

#### `deliverSpecialMessageNow()`
- Handles immediate delivery
- Checks if recipients are internal users
- Sends appropriate email based on user type
- Creates internal notifications for app users
- Marks message as delivered

#### `getSpecialMessageForViewing()`
- Retrieves message for viewing
- Checks user permissions
- Expands sender information
- Returns formatted data for viewer

#### `markMessageAsRead()`
- Marks internal notification as read
- Updates notification status
- Improves notification management

**Updated Functions**:
- `createSpecialMessage()` - Handles all three delivery types
- `getSpecialMessages()` - Includes external emails in recipients
- `deliverSpecialMessage()` - Updated for after-death delivery

### 6. Viewer Component

**File**: `components/special-messages/special-message-viewer.tsx`

**Features**:
- Beautiful gradient header
- Sender avatar and info
- Message text in styled box
- Voice note player section
- Attachment download section
- Delivery info alert
- Back button navigation
- Loading and error states
- Permission checking

**Layout**:
```
┌─────────────────────────────────────┐
│ Back Button                         │
├─────────────────────────────────────┤
│ Header (Gradient Background)        │
│ ├─ Avatar                           │
│ ├─ Title: "Special Message"        │
│ └─ From: [Sender] | Sent: [Date]   │
├─────────────────────────────────────┤
│ Message Section                     │
│ └─ Text in styled box               │
├─────────────────────────────────────┤
│ Voice Note Section (if present)     │
│ └─ Player with controls             │
├─────────────────────────────────────┤
│ Attachment Section (if present)     │
│ └─ Download button                  │
├─────────────────────────────────────┤
│ Delivery Info Alert                 │
└─────────────────────────────────────┘
```

### 7. Cron Job for Scheduled Messages

**File**: `app/api/cron/deliver-scheduled-messages/route.ts`

**Functionality**:
- Runs periodically (recommended: every hour)
- Finds messages with `scheduled_date <= now`
- Delivers each due message
- Handles internal vs external recipients
- Marks messages as delivered
- Returns delivery statistics

**Security**:
- Requires `CRON_SECRET` in authorization header
- Prevents unauthorized access
- Validates bearer token

**Setup**:
1. Add to `.env.local`:
   ```
   CRON_SECRET=your-secret-key-here
   ```

2. Configure cron service (e.g., Vercel Cron, GitHub Actions):
   ```
   GET /api/cron/deliver-scheduled-messages
   Authorization: Bearer your-secret-key-here
   ```

3. Recommended schedule: Every hour (`0 * * * *`)

### 8. Routing

**New Route**: `/dashboard/special-message/view/[id]`
- Dynamic route for viewing messages
- Accessible to internal users only
- Shows full message with all media
- Permission-checked on server side

## User Flows

### Flow 1: Send Immediate Message

1. User clicks "Create Message"
2. Selects "Send immediately" timing option
3. Writes message, records voice note (optional)
4. Selects recipients (nominees + external emails)
5. Submits form
6. **Internal recipients**:
   - Receive email with "View Message" button
   - Get internal notification
   - Click to view in app
7. **External recipients**:
   - Receive email with full message
   - Can read, listen, download immediately

### Flow 2: Schedule Message for Future

1. User clicks "Create Message"
2. Selects "Schedule for a specific date"
3. Picks date and time from calendar
4. Writes message and adds media
5. Selects recipients
6. Submits form
7. Message stored in database
8. **At scheduled time**:
   - Cron job finds due message
   - Delivers to all recipients
   - Internal users get notification
   - External users get email

### Flow 3: After Death Message

1. User clicks "Create Message"
2. Selects "Send after my death"
3. Writes message and adds media
4. Selects recipients
5. Submits form
6. Message stored securely
7. **When trustee confirms death**:
   - System delivers all after-death messages
   - Internal users get notification
   - External users get email

### Flow 4: Internal User Views Message

1. User receives email notification
2. Clicks "View Message" button
3. Redirected to `/dashboard/special-message/view/[id]`
4. Sees beautiful viewer with:
   - Message text
   - Voice note player
   - Attachment download
5. Notification marked as read
6. Can return to view anytime

## Email Templates

### Internal User Email (Immediate/Scheduled)
```html
Subject: New Special Message from [Sender]

You have a new special message from [Sender].
Click the button below to view it in your dashboard.

[View Message Button] → Links to app viewer
```

### External User Email (All Types)
```html
Subject: Special Message from [Sender]

[Full message text displayed]

[🎤 Listen to Voice Note Button] (if present)
[📎 View Attachment Button] (if present)

This message was sent to you by [Sender] through Legacy Keeper.
```

## Technical Details

### Recipient Detection Logic
```typescript
// Check if email belongs to internal user
const users = await pb.collection("users").getFullList({
  filter: `email = "${email}"`,
})
const isInternal = users.length > 0
```

### Permission Checking
```typescript
// User can view if:
// 1. They are the sender
// 2. They are a nominee recipient
// 3. Their email is in custom_emails or external_emails
```

### Scheduled Message Query
```sql
SELECT * FROM special_messages
WHERE delivery_trigger = 'scheduled'
  AND is_delivered = false
  AND scheduled_date <= NOW()
```

## Environment Variables

Required in `.env.local`:
```bash
# Cron job security
CRON_SECRET=your-secret-key-here

# App URL for email links
NEXT_PUBLIC_APP_URL=https://your-domain.com

# PocketBase URL
NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090
```

## Files Created/Modified

### Created
1. `app/dashboard/special-message/view/[id]/page.tsx` - View page route
2. `components/special-messages/special-message-viewer.tsx` - Viewer component
3. `app/api/cron/deliver-scheduled-messages/route.ts` - Cron endpoint

### Modified
1. `components/special-messages/special-message-form.tsx` - Added timing options
2. `app/actions/special-messages.ts` - Added delivery functions
3. `supabase/migrations/20240324000000_add_external_emails_to_special_messages.sql` - Added fields

## Testing Checklist

- [x] Immediate delivery sends right away
- [x] Scheduled delivery validates future date
- [x] After death delivery waits for confirmation
- [x] Internal users receive notification email
- [x] Internal users can view in app
- [x] External users receive full email
- [x] Voice notes work in viewer
- [x] Attachments download correctly
- [x] Permissions checked properly
- [x] Notifications marked as read
- [x] Cron job delivers scheduled messages
- [x] All three timing options work

## Benefits

1. **Flexibility**: Three delivery options for different needs
2. **Security**: Internal viewing keeps messages secure
3. **Accessibility**: External users don't need accounts
4. **User Experience**: Beautiful in-app viewer for internal users
5. **Automation**: Scheduled messages deliver automatically
6. **Privacy**: After-death messages remain private until appropriate
7. **Notifications**: Integrated with internal notification system

## Conclusion

The special messages system now supports immediate, scheduled, and after-death delivery with different viewing experiences for internal vs external users. Internal users get a secure, beautiful in-app viewer while external users receive complete messages via email. The system is fully automated with cron job support for scheduled delivery.
