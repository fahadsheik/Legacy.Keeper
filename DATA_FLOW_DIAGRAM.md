# Special Messages Data Flow

## Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                                                                 │
│  1. User types email: "test@example.com"                       │
│  2. User clicks "Add" button                                   │
│  3. Email added to state: customEmails = ["test@example.com"]  │
│  4. Debug panel shows: "Total Recipients: 1"                   │
│  5. User clicks "Create Message"                               │
│                                                                 │
│  ✓ Check: Browser Console (F12)                                │
│     === Form Submission ===                                     │
│     Custom Emails: ["test@example.com"]                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      FORM SUBMISSION                            │
│                                                                 │
│  FormData created:                                             │
│    - message: "Hello world"                                    │
│    - recipientType: "custom_emails"                            │
│    - customEmails: '["test@example.com"]'  ← JSON string      │
│    - deliveryTrigger: "immediate"                              │
│                                                                 │
│  Sent to: createSpecialMessage(formData)                       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      SERVER ACTION                              │
│              (app/actions/special-messages.ts)                  │
│                                                                 │
│  1. Parse FormData                                             │
│  2. Build payload:                                             │
│     {                                                          │
│       sender_id: "user123",                                    │
│       message: "Hello world",                                  │
│       recipient_type: "custom_emails",                         │
│       custom_emails: '["test@example.com"]',  ← JSON string   │
│       delivery_trigger: "immediate"                            │
│     }                                                          │
│  3. Save to database: pb.collection("special_messages").create()│
│  4. Return: { success: true, data: { id: "msg123", ... } }    │
│                                                                 │
│  ✓ Check: Server Console                                       │
│     === Creating Special Message ===                            │
│     Custom Emails: ["test@example.com"]                        │
│     Record created: { id: "msg123", custom_emails: "[...]" }   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE                                │
│                      (PocketBase)                               │
│                                                                 │
│  special_messages table:                                       │
│  ┌──────────┬────────────────┬─────────────────────────────┐  │
│  │ id       │ recipient_type │ custom_emails               │  │
│  ├──────────┼────────────────┼─────────────────────────────┤  │
│  │ msg123   │ custom_emails  │ ["test@example.com"]        │  │
│  └──────────┴────────────────┴─────────────────────────────┘  │
│                                                                 │
│  ✓ Check: Debug Page (/debug/special-messages)                 │
│     Enter message ID: msg123                                    │
│     Should show: custom_emails_parsed: ["test@example.com"]    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BACKGROUND EMAIL TRIGGER                     │
│                                                                 │
│  If delivery_trigger === "immediate":                          │
│    fetch('/api/special-messages/send-immediate', {             │
│      body: JSON.stringify({ messageId: "msg123" })             │
│    })                                                          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        EMAIL API                                │
│        (app/api/special-messages/send-immediate/route.ts)       │
│                                                                 │
│  1. Receive messageId: "msg123"                                │
│  2. Fetch from database:                                       │
│     message = pb.collection("special_messages").getOne("msg123")│
│  3. Parse recipients:                                          │
│     if (message.recipient_type === "custom_emails") {          │
│       customEmails = JSON.parse(message.custom_emails)         │
│       // ["test@example.com"]                                  │
│       recipients.push({ email: "test@example.com", ... })      │
│     }                                                          │
│  4. Send emails:                                               │
│     for (recipient of recipients) {                            │
│       sendMail({ to: recipient.email, ... })                   │
│     }                                                          │
│  5. Mark as delivered                                          │
│                                                                 │
│  ✓ Check: Server Console                                       │
│     === Send Immediate Email API Called ===                     │
│     Custom emails raw value: ["test@example.com"]              │
│     Total recipients: 1                                         │
│     ✓ Email sent to test@example.com                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         SMTP SERVER                             │
│                                                                 │
│  Email delivered to: test@example.com                          │
│  Subject: "Special Message from [sender]"                      │
│  Body: Full message content                                    │
└─────────────────────────────────────────────────────────────────┘
```

## Checkpoint Summary

| Step | Location | What to Check | Expected Value |
|------|----------|---------------|----------------|
| 1 | Browser UI | Debug panel | "Total Recipients: 1" |
| 2 | Browser Console | Form submission log | `Custom Emails: ["test@example.com"]` |
| 3 | Server Console | Server action log | `Record created: { custom_emails: "[...]" }` |
| 4 | Database | PocketBase / Debug page | `custom_emails: ["test@example.com"]` |
| 5 | Server Console | Email API log | `Total recipients: 1` |
| 6 | Server Console | Email send log | `✓ Email sent to test@example.com` |
| 7 | Email Inbox | Received email | Email in inbox or spam |

## Where Issues Can Occur

### ❌ Issue at Step 1-2 (Form State)
**Symptom**: Debug panel shows 0 recipients
**Cause**: Email not added to state
**Fix**: Click "Add" button after typing email

### ❌ Issue at Step 3 (Server Action)
**Symptom**: Server logs show `custom_emails: null`
**Cause**: FormData not sent correctly
**Fix**: Check form submission code

### ❌ Issue at Step 4 (Database)
**Symptom**: Debug page shows null
**Cause**: Database field missing or migration not run
**Fix**: Run migration, check PocketBase schema

### ❌ Issue at Step 5 (Email API Parsing)
**Symptom**: Email API logs show 0 recipients
**Cause**: JSON parsing error or wrong field name
**Fix**: Check parsing logs for errors

### ❌ Issue at Step 6 (Email Sending)
**Symptom**: Recipients found but email not sent
**Cause**: SMTP configuration error
**Fix**: Check .env.local, test with /api/test-email-config

## Data Format at Each Step

### Step 1: Form State (JavaScript)
```javascript
customEmails = ["test@example.com"]  // Array
```

### Step 2: FormData (HTTP)
```
customEmails: '["test@example.com"]'  // JSON string
```

### Step 3: Server Payload (JavaScript)
```javascript
{
  custom_emails: '["test@example.com"]'  // JSON string
}
```

### Step 4: Database (PocketBase)
```
custom_emails: ["test@example.com"]  // TEXT field containing JSON
```

### Step 5: Email API (JavaScript)
```javascript
customEmails = JSON.parse(message.custom_emails)
// ["test@example.com"]  // Array
```

### Step 6: Recipients Array (JavaScript)
```javascript
recipients = [
  { email: "test@example.com", isInternal: false }
]
```

## Quick Debug Commands

### Check Form State (Browser Console)
```javascript
// After adding email, before submitting
console.log('Form state:', {
  customEmails: customEmails,
  count: customEmails.length
});
```

### Check Database (Debug Page)
```
1. Go to: http://localhost:3000/debug/special-messages
2. Enter message ID
3. Click "Check"
4. Look for: custom_emails_parsed
```

### Check Email API (Browser Console)
```javascript
fetch('/api/special-messages/send-immediate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messageId: 'your-message-id' })
})
.then(r => r.json())
.then(console.log)
```

### Test SMTP (Browser Console)
```javascript
fetch('/api/test-email-config', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com' })
})
.then(r => r.json())
.then(console.log)
```

## Success Flow

```
✓ User adds email → State updated
✓ Form submits → FormData created
✓ Server action → Database saved
✓ Database → Data persisted
✓ Email API → Recipients parsed
✓ SMTP → Email sent
✓ Inbox → Email received
```

## Failure Flow Example

```
✓ User adds email → State updated
✓ Form submits → FormData created
✓ Server action → Database saved
✗ Database → custom_emails is NULL  ← PROBLEM HERE
✗ Email API → 0 recipients found
✗ SMTP → Nothing to send
✗ Inbox → No email
```

In this example, the issue is between server action and database, likely a migration or schema issue.
