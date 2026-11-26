# Zero Recipients Issue - Debugging Guide

## Problem
The system shows "Sending to 0 recipient(s)" even though an email was added.

## Root Cause
The recipients aren't being saved to the database or aren't being retrieved correctly.

## Added Logging

I've added comprehensive logging to track the data flow:

### 1. Form Submission Logs (Browser Console)
```
=== Form Submission ===
Recipient Type: custom_emails
Delivery Timing: immediate
Custom Emails: ["fahad96644@gmail.com"]
```

### 2. Server Action Logs (Server Console)
```
=== Creating Special Message ===
Recipient Type: custom_emails
Delivery Trigger: immediate
Custom Emails: ["fahad96644@gmail.com"]
Payload to save: { ..., custom_emails: '["fahad96644@gmail.com"]' }
Record created: { id: "...", custom_emails: '["fahad96644@gmail.com"]' }
```

### 3. Email API Logs (Server Console)
```
=== Send Immediate Email API Called ===
Message ID: abc123
Message retrieved: { recipient_type: "custom_emails", ... }
Custom emails: ["fahad96644@gmail.com"]
Total recipients: 1
```

## How to Debug

### Step 1: Open Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Create a new message
4. Look for `=== Form Submission ===`

**Check:**
- Is `Recipient Type` correct?
- Are emails showing in the array?

### Step 2: Check Server Console
Look for these logs in your terminal/server:

**When saving:**
```
=== Creating Special Message ===
Recipient Type: [should show custom_emails or nominees]
Custom Emails: [should show your email array]
Record created: [should show the saved data]
```

**When sending emails:**
```
=== Send Immediate Email API Called ===
Custom emails: [should show your email array]
Total recipients: [should be > 0]
```

### Step 3: Identify the Issue

**If browser console shows empty array:**
- Problem: Form isn't capturing emails
- Solution: Check if emails are being added to state

**If server action shows empty array:**
- Problem: FormData not being sent correctly
- Solution: Check form submission

**If email API shows empty array:**
- Problem: Data not saved to database
- Solution: Check database schema

## Common Issues & Solutions

### Issue 1: Emails Not in State
**Symptom:** Browser console shows `Custom Emails: []`

**Solution:**
1. Make sure you clicked "Add" button after typing email
2. Check if email appears in the list below input
3. Verify email validation passed

### Issue 2: Wrong Recipient Type
**Symptom:** `Recipient Type: nominees` but you selected "custom_emails"

**Solution:**
1. Make sure correct radio button is selected
2. Check if radio button value matches expected value

### Issue 3: Data Not Saved to Database
**Symptom:** Server action logs show data, but email API shows empty

**Solution:**
1. Check if `custom_emails` or `external_emails` field exists in database
2. Run migration: `supabase/migrations/20240324000000_add_external_emails_to_special_messages.sql`
3. Verify PocketBase schema has the field

### Issue 4: JSON Parsing Error
**Symptom:** Error in logs about JSON parsing

**Solution:**
1. Check if data is being stringified correctly
2. Verify `JSON.stringify()` is used when saving
3. Verify `JSON.parse()` is used when retrieving

## Quick Test

Run this in browser console after creating a message:

```javascript
// Get the message ID from the response
const messageId = "your-message-id-here";

// Manually trigger email send
fetch('/api/special-messages/send-immediate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messageId })
})
.then(r => r.json())
.then(data => {
  console.log('API Response:', data);
  console.log('Recipients found:', data.totalRecipients);
  if (data.totalRecipients === 0) {
    console.error('No recipients found in database!');
  }
})
```

## Expected Log Flow

### Correct Flow:
```
1. Browser: Custom Emails: ["email@example.com"]
2. Server Action: Custom Emails: ["email@example.com"]
3. Server Action: Record created with custom_emails field
4. Email API: Custom emails: ["email@example.com"]
5. Email API: Total recipients: 1
6. Email API: ✓ Email sent to email@example.com
```

### Broken Flow (Zero Recipients):
```
1. Browser: Custom Emails: ["email@example.com"]  ✓
2. Server Action: Custom Emails: ["email@example.com"]  ✓
3. Server Action: Record created  ✓
4. Email API: Custom emails: []  ✗ PROBLEM HERE
5. Email API: Total recipients: 0  ✗
```

## Database Schema Check

Verify your `special_messages` table has these fields:

```sql
-- Check if fields exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'special_messages'
AND column_name IN ('custom_emails', 'external_emails', 'nominee_ids');
```

**Expected result:**
- `custom_emails` - TEXT
- `external_emails` - TEXT  
- `nominee_ids` - TEXT

## Manual Database Check

If using PocketBase admin UI:
1. Go to http://127.0.0.1:8090/_/
2. Open `special_messages` collection
3. Find your message
4. Check if `custom_emails` or `external_emails` field has data
5. Should see: `["email@example.com"]`

## Next Steps

1. **Create a message** with external email
2. **Check browser console** - should show email in array
3. **Check server console** - should show email being saved
4. **Check email API logs** - should show email being retrieved
5. **If any step shows empty array** - that's where the problem is

## Still Showing 0 Recipients?

Collect these logs and share:
1. Browser console output (full `=== Form Submission ===` section)
2. Server console output (full `=== Creating Special Message ===` section)
3. Email API output (full `=== Send Immediate Email API Called ===` section)
4. Screenshot of the form showing the email added

This will help identify exactly where the data is being lost.
