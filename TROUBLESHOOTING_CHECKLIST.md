# Troubleshooting Checklist - Zero Recipients Issue

## Pre-Flight Checks

Before testing, verify these are complete:

- [ ] Next.js server is running (`npm run dev`)
- [ ] PocketBase is running (check `http://127.0.0.1:8090`)
- [ ] `.env.local` file exists with SMTP settings
- [ ] Server was restarted after any code/env changes
- [ ] Browser cache cleared (Ctrl+Shift+R or Cmd+Shift+R)

## Step-by-Step Testing

### Step 1: Form Interaction ✓

- [ ] Navigate to `/dashboard/special-message`
- [ ] Click "Create New Message"
- [ ] Select "Send to external email addresses only"
- [ ] Type an email address (e.g., `test@example.com`)
- [ ] **Click the "Add" button** (don't skip this!)
- [ ] Email appears in the list below the input
- [ ] Debug panel (blue box) shows "Total Recipients: 1"

**If Step 1 fails:**
- Email not appearing in list → Check if "Add" button was clicked
- Debug panel shows 0 → Email not in state, try again
- No debug panel visible → Check NODE_ENV is development

### Step 2: Form Submission ✓

- [ ] Write a message in the textarea
- [ ] Select "Send immediately"
- [ ] Open browser DevTools (F12)
- [ ] Go to Console tab
- [ ] Click "Create Message" button
- [ ] See log: `=== Form Submission ===`
- [ ] See log: `Custom Emails: ["test@example.com"]`
- [ ] Form shows success message

**If Step 2 fails:**
- No console logs → Check browser console is open
- Empty array in logs → Go back to Step 1
- Error message → Read the error, check validation

### Step 3: Server Action ✓

- [ ] Check terminal/server console
- [ ] See log: `=== Creating Special Message ===`
- [ ] See log: `Custom Emails: ["test@example.com"]`
- [ ] See log: `Payload to save: { ... custom_emails: '["test@example.com"]' }`
- [ ] See log: `Record created: { id: "...", custom_emails: '["test@example.com"]' }`
- [ ] Note the message ID from logs

**If Step 3 fails:**
- No server logs → Server not running or not watching console
- custom_emails is null → FormData not sent correctly
- Error in logs → Read error message, check database connection

### Step 4: Database Verification ✓

- [ ] Copy the message ID from Step 3
- [ ] Go to `/debug/special-messages`
- [ ] Paste the message ID
- [ ] Click "Check" button
- [ ] See `"recipient_type": "custom_emails"`
- [ ] See `"custom_emails": "[\"test@example.com\"]"`
- [ ] See `"custom_emails_parsed": ["test@example.com"]`

**If Step 4 fails:**
- Message not found → Check message ID is correct
- custom_emails is null → Database field missing, run migration
- Parse error → Data format issue, check database content

### Step 5: Email API Trigger ✓

- [ ] Check server console immediately after form submission
- [ ] See log: `=== Send Immediate Email API Called ===`
- [ ] See log: `Message ID: [your-message-id]`
- [ ] See log: `=== Parsing Recipients ===`
- [ ] See log: `Processing custom_emails recipient type`
- [ ] See log: `Custom emails raw value: ["test@example.com"]`
- [ ] See log: `Parsed custom emails: ["test@example.com"]`
- [ ] See log: `Total recipients built: 1`

**If Step 5 fails:**
- No API logs → API not called, check form code
- 0 recipients → Check parsing logs for errors
- Parse error → Check database data format

### Step 6: Email Sending ✓

- [ ] Continue checking server console
- [ ] See log: `Sending email to test@example.com (internal: false)`
- [ ] See log: `✓ Email sent to test@example.com`
- [ ] See log: `Message marked as delivered`
- [ ] See log: `=== Email sending complete: 1/1 sent ===`

**If Step 6 fails:**
- Error sending email → Check SMTP configuration
- Connection refused → Check SMTP host/port
- Authentication failed → Check SMTP credentials
- No logs → Email API not reached, check Step 5

### Step 7: Email Receipt ✓

- [ ] Wait 2-3 minutes
- [ ] Check inbox for test@example.com
- [ ] Check spam/junk folder
- [ ] Email received with correct content

**If Step 7 fails:**
- No email after 5 minutes → Check SMTP logs
- Email in spam → Normal, not an error
- Wrong content → Check email template

## Quick Diagnostic Tests

### Test 1: SMTP Configuration

Run in browser console:
```javascript
fetch('/api/test-email-config', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'your-email@example.com' })
})
.then(r => r.json())
.then(data => {
  if (data.success) {
    console.log('✓ SMTP working');
  } else {
    console.error('✗ SMTP error:', data.error);
  }
})
```

**Expected**: `{ success: true }`

### Test 2: Database Content

1. Go to `http://127.0.0.1:8090/_/`
2. Login to PocketBase admin
3. Open `special_messages` collection
4. Find your message
5. Check `custom_emails` field has data

**Expected**: `["test@example.com"]`

### Test 3: Manual Email Trigger

Run in browser console (replace message ID):
```javascript
fetch('/api/special-messages/send-immediate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messageId: 'your-message-id' })
})
.then(r => r.json())
.then(data => {
  console.log('Recipients:', data.totalRecipients);
  console.log('Sent:', data.sentCount);
  if (data.errors) console.error('Errors:', data.errors);
})
```

**Expected**: `{ success: true, sentCount: 1, totalRecipients: 1 }`

## Common Issues Checklist

### Issue: Email Not Added to Form

- [ ] Typed email in input field
- [ ] Clicked "Add" button (not just Enter)
- [ ] Email appears in list below
- [ ] Debug panel shows count > 0

### Issue: Data Not Saved to Database

- [ ] Database migration ran successfully
- [ ] `custom_emails` field exists in schema
- [ ] PocketBase is running
- [ ] No errors in server console

### Issue: Email API Shows 0 Recipients

- [ ] Message exists in database
- [ ] `custom_emails` field is not null
- [ ] Data is valid JSON format
- [ ] No parsing errors in logs

### Issue: SMTP Not Working

- [ ] `.env.local` has all SMTP_* variables
- [ ] Using App Password for Gmail (not regular password)
- [ ] Port 587 or 465 is not blocked
- [ ] SMTP credentials are correct
- [ ] Server restarted after env changes

## Environment Variables Checklist

Verify `.env.local` has these (with actual values):

```bash
# Required for email sending
- [ ] SMTP_HOST=smtp.gmail.com
- [ ] SMTP_PORT=587
- [ ] SMTP_USER=your-email@gmail.com
- [ ] SMTP_PASSWORD=your-app-password
- [ ] SMTP_FROM=noreply@yourdomain.com

# Required for app
- [ ] NEXT_PUBLIC_APP_URL=http://localhost:3000
- [ ] NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090
```

## Database Schema Checklist

Verify `special_messages` table has these fields:

- [ ] `id` (TEXT, primary key)
- [ ] `sender_id` (TEXT)
- [ ] `message` (TEXT)
- [ ] `recipient_type` (TEXT)
- [ ] `custom_emails` (TEXT) ← Important!
- [ ] `external_emails` (TEXT) ← Important!
- [ ] `nominee_ids` (TEXT)
- [ ] `delivery_trigger` (TEXT)
- [ ] `is_delivered` (BOOLEAN)

## Success Indicators

When everything works, you should see:

✅ **Form**: Debug panel shows "Total Recipients: 1"
✅ **Browser Console**: `Custom Emails: ["test@example.com"]`
✅ **Server Console**: `Record created: { custom_emails: '["test@example.com"]' }`
✅ **Debug Page**: `custom_emails_parsed: ["test@example.com"]`
✅ **Server Console**: `Total recipients: 1`
✅ **Server Console**: `✓ Email sent to test@example.com`
✅ **Email Inbox**: Email received

## Failure Patterns

### Pattern 1: Form Issue
```
❌ Debug panel: 0 recipients
❌ Browser console: []
→ Fix: Click "Add" button
```

### Pattern 2: Database Issue
```
✅ Browser console: ["test@example.com"]
❌ Server console: custom_emails: null
→ Fix: Run migration, check schema
```

### Pattern 3: Parsing Issue
```
✅ Database: custom_emails has data
❌ Email API: 0 recipients
→ Fix: Check parsing logs for errors
```

### Pattern 4: SMTP Issue
```
✅ Email API: 1 recipient
❌ Email sending: Error
→ Fix: Check SMTP configuration
```

## Final Verification

After fixing any issues, run through all steps again:

1. [ ] Create new message
2. [ ] Add external email
3. [ ] Check debug panel shows 1 recipient
4. [ ] Submit form
5. [ ] Check all console logs
6. [ ] Verify with debug page
7. [ ] Confirm email received

## Getting Help

If all steps pass but still no email:

1. Collect all logs (browser + server)
2. Screenshot debug page output
3. Check spam folder
4. Wait 5 minutes
5. Try different email address
6. Test SMTP with test endpoint

## Notes

- Always check server console AND browser console
- Debug panel only shows in development mode
- Logs are prefixed with `===` for easy finding
- Message ID is needed for debug page
- SMTP errors appear in server console
- Email delivery can take 1-3 minutes

## Quick Reference

| Tool | URL | Purpose |
|------|-----|---------|
| Debug Page | `/debug/special-messages` | Check database content |
| Debug API | `/api/debug/message/[id]` | Get message data |
| Test Email | `/api/test-email-config` | Test SMTP |
| PocketBase Admin | `http://127.0.0.1:8090/_/` | View database |
| Special Messages | `/dashboard/special-message` | Create messages |
