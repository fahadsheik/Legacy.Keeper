# Quick Fix Guide - Zero Recipients Issue

## Immediate Actions

### 1. Open Debug Page
Go to: `http://localhost:3000/debug/special-messages`

### 2. Create Test Message
1. Go to `/dashboard/special-message`
2. Click "Create New Message"
3. Select "Send to external email addresses only"
4. Type: `test@example.com`
5. Click "Add" button (important!)
6. Write any message
7. Select "Send immediately"
8. Click "Create Message"

### 3. Get Message ID
After creating, you'll see a success message. The message ID is in:
- The URL if redirected
- Browser console logs
- Database (PocketBase admin at `http://127.0.0.1:8090/_/`)

### 4. Check Message Data
1. Go to `/debug/special-messages`
2. Paste the message ID
3. Click "Check"
4. Look for `custom_emails_parsed` field

**Expected**:
```json
{
  "custom_emails_parsed": ["test@example.com"]
}
```

**If you see this**: Data is saved correctly, issue is in email sending
**If null or empty**: Data not saved, issue is in form/server action

### 5. Test Email Sending
On the debug page, click "Test Email" button

**Check server console for**:
```
=== Send Immediate Email API Called ===
Total recipients: 1
✓ Email sent to test@example.com
```

## Quick Checks

### ✓ Form Working?
**Browser Console** should show:
```
Custom Emails: ["test@example.com"]
```

### ✓ Data Saved?
**Debug page** should show:
```json
"custom_emails_parsed": ["test@example.com"]
```

### ✓ Email Sent?
**Server console** should show:
```
✓ Email sent to test@example.com
```

## Common Mistakes

### ❌ Forgot to Click "Add"
After typing email, you MUST click the "Add" button. Just typing doesn't add it.

### ❌ Wrong Recipient Type
Make sure you selected "Send to external email addresses only" if using custom emails.

### ❌ Server Not Restarted
After any code changes, restart Next.js server:
```bash
# Stop server (Ctrl+C)
# Start again
npm run dev
```

### ❌ Missing Environment Variables
Check `.env.local` has:
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@yourdomain.com
```

## Test Email Configuration

Run this in browser console:
```javascript
fetch('/api/test-email-config', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'your-email@example.com' })
})
.then(r => r.json())
.then(data => {
  console.log('Email test result:', data);
  if (data.success) {
    console.log('✓ SMTP is configured correctly');
  } else {
    console.error('✗ SMTP configuration error:', data.error);
  }
})
```

## Where to Look for Logs

### Browser Console (F12)
- Form submission data
- API call responses
- JavaScript errors

### Server Console (Terminal)
- Server action logs
- Email API logs
- Database operations
- SMTP errors

### Debug Page
- Database content
- Parsed JSON data
- Message details

## If Still Not Working

### Check These in Order:

1. **Is email in browser console?**
   - No → Form issue, check if "Add" button clicked
   - Yes → Continue

2. **Is email in debug page?**
   - No → Database save issue, check server logs
   - Yes → Continue

3. **Does test-email-config work?**
   - No → SMTP issue, check environment variables
   - Yes → Continue

4. **Are there errors in server console?**
   - Yes → Read the error message
   - No → Check spam folder, wait 2-3 minutes

## Gmail App Password Setup

If using Gmail:

1. Go to Google Account → Security
2. Enable 2-Step Verification
3. Go to App Passwords
4. Generate password for "Mail"
5. Copy 16-character password
6. Use in `.env.local` as `SMTP_PASSWORD`
7. Restart server

## Success Checklist

- [ ] Email appears in form list after clicking "Add"
- [ ] Browser console shows email in array
- [ ] Debug page shows email in `custom_emails_parsed`
- [ ] Server console shows "Total recipients: 1"
- [ ] Server console shows "✓ Email sent"
- [ ] No errors in server console
- [ ] Email received (check spam folder)

## Still Stuck?

Share these:
1. Screenshot of debug page output
2. Browser console logs (full)
3. Server console logs (full)
4. Which step failed from the checklist above
