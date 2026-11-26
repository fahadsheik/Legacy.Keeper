# Special Messages System - After-Death Delivery

## Overview
A system that allows users to create special messages that will only be delivered to nominees or custom email addresses after their death is confirmed by a trustee.

## Key Features

### 1. Message Creation
- Write personal messages for loved ones
- Attach files (PDF, images, etc.)
- Choose recipients:
  - **Nominees**: Select from accepted nominees
  - **Custom Emails**: Add any email addresses
- Messages are stored securely and not visible to recipients

### 2. Delivery Control
- Messages are **NOT delivered immediately**
- Delivery trigger: **After death confirmation**
- Only trustees can confirm death and trigger delivery
- All messages delivered simultaneously upon confirmation

### 3. Trustee Workflow
- Trustees see users with pending messages
- Confirm death with reason/documentation
- System automatically delivers all pending messages
- Audit trail maintained for compliance

## Database Schema

### Updated special_messages Table
```sql
CREATE TABLE special_messages (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL,
  message TEXT NOT NULL,
  recipient_type TEXT DEFAULT 'nominees' CHECK (recipient_type IN ('nominees', 'custom_emails')),
  nominee_ids TEXT, -- JSON array of nominee IDs
  custom_emails TEXT, -- JSON array of email addresses
  delivery_trigger TEXT DEFAULT 'after_death' CHECK (delivery_trigger IN ('immediate', 'after_death')),
  is_delivered BOOLEAN DEFAULT FALSE,
  delivered_at TEXT,
  delivered_by TEXT, -- Trustee/Admin who triggered delivery
  death_confirmed_at TEXT,
  death_confirmed_by TEXT, -- Trustee who confirmed death
  attachment_url TEXT,
  created TEXT,
  updated TEXT
);
```

### Indexes
```sql
CREATE INDEX idx_special_messages_user ON special_messages(sender_id);
CREATE INDEX idx_special_messages_delivered ON special_messages(is_delivered);
CREATE INDEX idx_special_messages_trigger ON special_messages(delivery_trigger);
```

## Components

### 1. SpecialMessageForm
**File**: `components/special-messages/special-message-form.tsx`

Features:
- Message text area
- File attachment upload
- Recipient type selection (nominees/custom emails)
- Nominee multi-select with checkboxes
- Custom email input with add/remove
- Validation and error handling

Usage:
```tsx
import { SpecialMessageForm } from "@/components/special-messages/special-message-form"

<SpecialMessageForm
  existingMessage={message} // Optional for editing
  onSuccess={() => {
    // Handle success
  }}
  onCancel={() => {
    // Handle cancel
  }}
/>
```

### 2. DeathConfirmationDialog
**File**: `components/special-messages/death-confirmation-dialog.tsx`

Features:
- Confirmation dialog with warning
- Reason input (required)
- Shows pending message count
- Delivers all messages on confirmation
- Audit logging

Usage:
```tsx
import { DeathConfirmationDialog } from "@/components/special-messages/death-confirmation-dialog"

<DeathConfirmationDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  userId="user_id"
  userName="John Doe"
  pendingMessagesCount={5}
  onSuccess={() => {
    // Refresh data
  }}
/>
```

### 3. TrusteePendingMessages
**File**: `components/special-messages/trustee-pending-messages.tsx`

Features:
- Lists users with pending messages
- Shows message count per user
- "Confirm Death & Deliver" button
- Auto-refresh after delivery

Usage:
```tsx
import { TrusteePendingMessages } from "@/components/special-messages/trustee-pending-messages"

<TrusteePendingMessages />
```

## Server Actions

### File: `app/actions/special-messages.ts`

#### createSpecialMessage(formData)
Creates a new special message.

**Parameters:**
- `message` - Message text
- `recipientType` - "nominees" or "custom_emails"
- `nomineeIds` - JSON array of nominee IDs (if nominees)
- `customEmails` - JSON array of emails (if custom)
- `file` - Optional attachment

**Returns:**
```typescript
{ success: boolean, data?: any, error?: string }
```

#### updateSpecialMessage(id, formData)
Updates an existing message (only if not delivered).

**Parameters:** Same as createSpecialMessage

**Returns:**
```typescript
{ success: boolean, data?: any, error?: string }
```

#### deleteSpecialMessage(id)
Deletes a special message.

**Returns:**
```typescript
{ success: boolean, error?: string }
```

#### confirmDeathAndDeliverMessages(userId, reason)
Trustee confirms death and delivers all pending messages.

**Parameters:**
- `userId` - ID of deceased user
- `reason` - Reason for confirmation (required)

**Returns:**
```typescript
{
  success: boolean,
  messagesDelivered?: number,
  message?: string,
  error?: string
}
```

#### getNominees()
Gets all nominees for current user.

**Returns:**
```typescript
Array<{
  id: string,
  name: string,
  email: string,
  status: string
}>
```

#### getUsersWithPendingMessages()
Gets all users (where current user is trustee) with pending messages.

**Returns:**
```typescript
{
  success: boolean,
  data: Array<{
    userId: string,
    userName: string,
    userEmail: string,
    pendingMessagesCount: number
  }>
}
```

#### getPendingMessagesCount(userId)
Gets count of pending messages for a specific user.

**Returns:**
```typescript
{ success: boolean, count: number }
```

## User Flows

### Flow 1: User Creates Special Message

```
User → Dashboard → Special Messages
  ↓
Click "Create Message"
  ↓
Write message & select recipients
  ↓
Choose: Nominees OR Custom Emails
  ↓
If Nominees:
  - Select from accepted nominees list
If Custom Emails:
  - Add email addresses one by one
  ↓
Optional: Attach file
  ↓
Submit → Message saved (not delivered)
  ↓
Message status: "Pending Delivery"
```

### Flow 2: Trustee Delivers Messages

```
Trustee → Dashboard → Pending Messages
  ↓
See list of users with pending messages
  ↓
Click "Confirm Death & Deliver" for user
  ↓
Dialog opens with warning
  ↓
Enter reason for confirmation
  ↓
Click "Confirm & Deliver Messages"
  ↓
System:
  1. Marks death as confirmed
  2. Fetches all pending messages
  3. Gets recipient emails
  4. Sends email to each recipient
  5. Marks messages as delivered
  6. Logs audit trail
  ↓
Recipients receive emails with message
```

### Flow 3: Recipient Receives Message

```
Recipient receives email
  ↓
Email contains:
  - Subject: "Special Message from [Name]"
  - Message text
  - Attachment link (if any)
  - Footer: "Scheduled by [Name] through Legacy Keeper"
  ↓
Recipient can read message and download attachment
```

## Email Template

```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #333;">Special Message from [Sender Name]</h2>
  <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
    <p style="white-space: pre-wrap; color: #555;">[Message Text]</p>
  </div>
  [If attachment exists:]
  <p style="margin-top: 20px;">
    <a href="[Attachment URL]" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">
      View Attachment
    </a>
  </p>
  <p style="color: #888; font-size: 12px; margin-top: 30px;">
    This message was scheduled to be delivered to you by [Sender Name] through Legacy Keeper.
  </p>
</div>
```

## Security & Privacy

### Message Storage
- Messages stored encrypted in database
- Not visible to recipients before delivery
- Not visible to trustees (only count)
- Only sender can view/edit before delivery

### Access Control
- Only sender can create/edit/delete their messages
- Only assigned trustees can confirm death
- Trustees must provide reason for confirmation
- All actions logged for audit

### Delivery Guarantees
- Messages delivered only once
- Cannot be re-delivered after confirmation
- Cannot be edited after delivery
- Delivery status tracked per message

## Integration Guide

### Add to User Dashboard

```tsx
// In app/dashboard/special-message/page.tsx
import { SpecialMessageForm } from "@/components/special-messages/special-message-form"
import { getSpecialMessages } from "@/app/actions/special-messages"

export default async function SpecialMessagesPage() {
  const messages = await getSpecialMessages()

  return (
    <div>
      <h1>Special Messages</h1>
      <SpecialMessageForm />
      {/* Display existing messages */}
    </div>
  )
}
```

### Add to Trustee Dashboard

```tsx
// In app/dashboard/trustees/pending-messages/page.tsx
import { TrusteePendingMessages } from "@/components/special-messages/trustee-pending-messages"

export default function TrusteePendingMessagesPage() {
  return (
    <div>
      <h1>Pending Special Messages</h1>
      <TrusteePendingMessages />
    </div>
  )
}
```

### Add to Operations Dashboard

```tsx
// In app/operations/special-messages/page.tsx
import { TrusteePendingMessages } from "@/components/special-messages/trustee-pending-messages"

export default function OperationsSpecialMessagesPage() {
  return (
    <div>
      <h1>Special Messages Management</h1>
      <TrusteePendingMessages />
      {/* Additional admin controls */}
    </div>
  )
}
```

## Testing Checklist

- [ ] User can create message with nominees
- [ ] User can create message with custom emails
- [ ] User can attach files to messages
- [ ] User can edit undelivered messages
- [ ] User cannot edit delivered messages
- [ ] User can delete undelivered messages
- [ ] Trustee sees users with pending messages
- [ ] Trustee can confirm death with reason
- [ ] All pending messages delivered on confirmation
- [ ] Recipients receive emails with correct content
- [ ] Attachments accessible via email links
- [ ] Messages marked as delivered after sending
- [ ] Audit trail created for all actions
- [ ] Only accepted nominees shown in selection
- [ ] Email validation works for custom emails
- [ ] File size limit enforced (10 MB)
- [ ] Duplicate email prevention works

## Migration

Run the migration to add new fields:
```bash
supabase db push
```

Migration file: `supabase/migrations/20240323000000_update_special_messages.sql`

## Future Enhancements

- [ ] Scheduled delivery (specific date/time)
- [ ] Video message support
- [ ] Multiple attachments per message
- [ ] Message templates
- [ ] Preview before delivery
- [ ] Delivery confirmation receipts
- [ ] Message expiration dates
- [ ] Conditional delivery (e.g., on specific events)
- [ ] Message versioning
- [ ] Bulk message creation
- [ ] Message categories/tags
- [ ] Search and filter messages
- [ ] Export messages to PDF
- [ ] Multi-language support
- [ ] Rich text editor for messages
- [ ] Delivery scheduling calendar

## Troubleshooting

### Messages not delivered
1. Check trustee relationship is active
2. Verify death confirmation was successful
3. Check email addresses are valid
4. Review email logs for delivery errors

### Recipients not receiving emails
1. Check spam/junk folders
2. Verify email addresses are correct
3. Check email service configuration
4. Review SMTP logs

### Cannot edit message
1. Check if message is already delivered
2. Verify user ownership
3. Check user permissions

### Trustee cannot confirm death
1. Verify trustee relationship is accepted
2. Check trustee email matches
3. Ensure reason is provided
4. Check user permissions

## Support

For issues or questions:
1. Check this documentation
2. Review error messages in console
3. Check audit logs for delivery status
4. Contact system administrator
