# Special Messages - Zero Recipients Debugging Steps

## Current Status
The system shows "Sending to 0 recipient(s)" even though an email was added to the form.

## What I've Added

### 1. Enhanced Logging
Added detailed logging at every step of the process:

**Form Submission** (`components/special-messages/special-message-form.tsx`):
- Logs recipient type, delivery timing, and email arrays before submission

**Server Action** (`app/actions/special-messages.ts`):
- Logs payload being saved
- Logs the created record with all fields
- Shows full JSON of saved record

**Email API** (`app/api/special-messages/send-immediate/route.ts`):
- Logs raw message data from database
- Logs parsing of each recipient type
- Shows detailed parsing steps for custom_emails
- Catches and logs JSON parsing errors
- Shows final recipient count

### 2. Debug Tools

**Debug Page**: `/debug/special-messages`
- Enter a message ID to see what's stored in database
- Test email sending for a specific message
- View parsed JSON data

**Debug API**: `/api/debug/message/[id]`
- Returns raw and parsed data for a message
- Shows all recipient fields

**Test Email API**: `/api/test-email-config`
- Tests SMTP configuration
- Verifies email can be sent

## Step-by-Step Debugging Process

### Step 1: Create a Test Message
1. Go to `/dashboard/special-message`
2. Click "Create New Message"
3. Select "Send to external email addresses only"
4. Add an email (e.g., `test@example.com`)
5. Click "Add" button
6. Verify email appears in the list
7. Write a message
8. Select "Send immediately"
9. Click "Create Message"

### Step 2: Check Browser Console
Open browser DevTools (F12) and look for:

```
=== Form Submission ===
Recipient Type: custom_emails
Delivery Timing: immediate
Custom Emails: ["test@example.com"]
```

**✓ If you see the email in the array**: Form is working correctly
**✗ If array is empty**: Problem is in the form state management

### Step 3: Check Server Console
Look in your terminal/server logs for:

```
=== Creating Special Message ===
Recipient Type: custom_emails
Custom Emails: ["test@example.com"]
Payload to save: { ..., custom_emails: '["test@example.com"]' }
Record created: { id: "...", custom_emails: '["test@example.com"]' }
```

**✓ If you see the email**: Data is being saved correctly
**✗ If custom_emails is null/empty**: Problem is in payload creation

### Step 4: Check Email API Logs
Look for:

```
=== Send Immediate Email API Called ===
Message ID: abc123
=== Parsing Recipients ===
Raw message data: { recipient_type: "custom_emails", custom_emails: '["test@example.com"]' }
Processing custom_emails recipient type
Custom emails raw value: ["test@example.com"]
Parsed custom emails: ["test@example.com"]
Adding custom email: test@example.com
=== Recipients Parsing Complete ===
Total recipients built: 1
```

**✓ If you see 1 recipient**: Email should be sent
**✗ If 0 recipients**: Problem is in parsing or database retrieval

### Step 5: Use Debug Page
1. Go to `/debug/special-messages`
2. Enter the message ID (from URL or database)
3. Click "Check"
4. Verify the output shows:
   ```json
   {
     "recipient_type": "custom_emails",
     "custom_emails": "[\"test@example.com\"]",
     "custom_emails_parsed": ["test@example.com"]
   }
   ```

### Step 6: Test Email Configuration
```bash
curl -X POST http://localhost:3000/api/test-email-config \
  -H "Content-Type: application/json" \
  -d '{"email":"your-email@example.com"}'
```

Or in browser console:
```javascript
fetch('/api/test-email-config', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'your-email@example.com' })
})
.then(r => r.json())
.then(console.log)
```

**Expected**: `{ success: true, message: "Test email sent successfully" }`

## Common Issues & Solutions

### Issue 1: Email Not in Form State
**Symptom**: Browser console shows empty array
**Solution**: 
- Make sure you clicked "Add" button
- Check email validation (must be valid format)
- Verify email appears in the list below input

### Issue 2: Data Not Saved to Database
**Symptom**: Server action logs show data, but debug page shows null
**Solution**:
- Check if database migration ran successfully
- Verify `custom_emails` field exists in `special_messages` table
- Check PocketBase admin UI at `http://127.0.0.1:8090/_/`

### Issue 3: JSON Parsing Error
**Symptom**: Email API logs show parsing error
**Solution**:
- Check if data is valid JSON string
- Verify it's not double-stringified
- Look for the detailed error message in logs

### Issue 4: SMTP Configuration
**Symptom**: Recipients found but email not sent
**Solution**:
- Check `.env.local` has all SMTP_* variables
- Use App Password for Gmail (not regular password)
- Test with `/api/test-email-config` endpoint
- Check spam folder

## Environment Variables Checklist

Verify these are set in `.env.local`:

```bash
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@yourdomain.com

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# PocketBase
NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090
```

**Important**: Restart Next.js server after changing `.env.local`

## Database Schema Verification

Run this in PocketBase admin UI or SQL client:

```sql
-- Check if custom_emails field exists
SELECT * FROM special_messages LIMIT 1;
```

Should show columns including:
- `recipient_type`
- `custom_emails`
- `external_emails`
- `nominee_ids`

## Next Steps

1. **Follow Steps 1-6 above**
2. **Collect logs from each step**
3. **Identify where the data is lost**:
   - Form → Server Action → Database → Email API
4. **Apply the appropriate solution**

## Success Indicators

✅ Browser console shows email in array
✅ Server action logs show email being saved
✅ Debug page shows email in database
✅ Email API logs show 1 recipient
✅ Email API logs show "✓ Email sent"
✅ Email received in inbox

## Still Having Issues?

If you've followed all steps and still see 0 recipients, collect:

1. Full browser console output
2. Full server console output
3. Screenshot of debug page output
4. Response from test-email-config endpoint

Then check:
- Is the message ID correct?
- Is PocketBase running?
- Are you looking at the right message?
- Did you restart the server after code changes?
