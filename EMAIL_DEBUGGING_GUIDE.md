# Email Debugging Guide - Special Messages

## Issue: External Users Not Receiving Emails

### Step 1: Check Server Logs

After creating a message with immediate delivery, check your server console/terminal for logs:

**Look for these log messages:**
```
=== Send Immediate Email API Called ===
Message ID: [message-id]
PocketBase authenticated
Message retrieved: { id: ..., recipient_type: ..., delivery_trigger: ... }
Sender name: [name]
External emails: ["email@example.com"]
Total recipients: 1
Recipients: [{ email: "email@example.com", isInternal: false }]
Sending email to email@example.com (internal: false)
✓ Email sent to email@example.com
Message marked as delivered
=== Email sending complete: 1/1 sent ===
```

**If you see errors:**
- Look for `✗ Failed to send to [email]` messages
- Check the error message that follows

### Step 2: Test Email Configuration

Use the test endpoint to verify your email setup:

**Method 1: Using curl**
```bash
curl -X POST http://localhost:3000/api/test-email-config \
  -H "Content-Type: application/json" \
  -d '{"email":"your-test-email@example.com"}'
```

**Method 2: Using browser console**
```javascript
fetch('/api/test-email-config', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'your-test-email@example.com' })
})
.then(r => r.json())
.then(console.log)
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Test email sent successfully"
}
```

**If it fails:**
```json
{
  "success": false,
  "error": "Error message here",
  "details": "Detailed error information"
}
```

### Step 3: Verify Environment Variables

Check your `.env.local` file has these variables:

```bash
# Email Configuration
SMTP_HOST=smtp.gmail.com              # Your SMTP server
SMTP_PORT=587                         # Usually 587 or 465
SMTP_USER=your-email@gmail.com        # Your email
SMTP_PASSWORD=your-app-password       # App password (not regular password)
SMTP_FROM=noreply@yourdomain.com      # From address

# App URL (for links in emails)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# PocketBase
NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090
```

**Important Notes:**
- For Gmail, you need an **App Password**, not your regular password
- Generate App Password: Google Account → Security → 2-Step Verification → App Passwords
- Port 587 uses STARTTLS, Port 465 uses SSL/TLS

### Step 4: Check Email Service Logs

**Common Issues:**

1. **Gmail Blocking**
   - Gmail may block "less secure apps"
   - Solution: Use App Password (see above)
   - Enable 2-factor authentication first

2. **Rate Limiting**
   - Email service may limit sends per minute
   - Solution: Wait a few minutes between tests

3. **Spam Filters**
   - Emails may go to spam folder
   - Solution: Check spam/junk folder

4. **Invalid Credentials**
   - Wrong username/password
   - Solution: Double-check credentials in `.env.local`

### Step 5: Manual Email Test

Create a simple test to isolate the issue:

**File**: `test-email.js` (create in project root)
```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'your-email@gmail.com',
    pass: 'your-app-password'
  }
});

transporter.sendMail({
  from: 'your-email@gmail.com',
  to: 'test-recipient@example.com',
  subject: 'Test Email',
  html: '<h1>Test</h1><p>This is a test email.</p>'
}, (error, info) => {
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Success:', info.response);
  }
});
```

**Run it:**
```bash
node test-email.js
```

### Step 6: Check Browser Console

After creating a message, check browser console for:

```
Triggering immediate email delivery for message: [id]
Email delivery response: { success: true, sentCount: 1, totalRecipients: 1 }
```

**If you see errors:**
- Network error → API endpoint not reachable
- 500 error → Server-side issue (check server logs)
- 400 error → Invalid request

### Step 7: Verify API Endpoint is Called

Add this to your browser console after creating a message:

```javascript
// Monitor network requests
const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.name.includes('send-immediate')) {
      console.log('API called:', entry.name);
      console.log('Duration:', entry.duration, 'ms');
    }
  }
});
observer.observe({ entryTypes: ['resource'] });
```

### Step 8: Common Solutions

#### Solution 1: Gmail App Password Setup
1. Go to Google Account settings
2. Security → 2-Step Verification (enable if not enabled)
3. Security → App Passwords
4. Generate new app password for "Mail"
5. Copy the 16-character password
6. Use this in `.env.local` as `SMTP_PASSWORD`

#### Solution 2: Use Different Email Service

**SendGrid** (recommended for production):
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-api-key
SMTP_FROM=verified-sender@yourdomain.com
```

**Mailgun**:
```bash
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASSWORD=your-mailgun-password
SMTP_FROM=noreply@your-domain.mailgun.org
```

#### Solution 3: Check Firewall/Network
- Ensure port 587 or 465 is not blocked
- Try from different network
- Check if VPN is interfering

### Step 9: Debugging Checklist

- [ ] Server logs show "Email sending complete"
- [ ] No error messages in server logs
- [ ] Test endpoint returns success
- [ ] Environment variables are set correctly
- [ ] Email credentials are valid
- [ ] Port is not blocked by firewall
- [ ] Checked spam/junk folder
- [ ] Waited 2-3 minutes for delivery
- [ ] Browser console shows API was called
- [ ] API returns success response

### Step 10: Get Detailed Error Info

If emails still not sending, add this to get more details:

**In browser console after creating message:**
```javascript
fetch('/api/special-messages/send-immediate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messageId: 'your-message-id' })
})
.then(r => r.json())
.then(data => {
  console.log('Full response:', data);
  if (data.errors) {
    console.error('Errors:', data.errors);
  }
})
.catch(err => console.error('Request failed:', err));
```

## Quick Fix Checklist

1. ✅ Restart Next.js server after changing `.env.local`
2. ✅ Use App Password for Gmail (not regular password)
3. ✅ Check spam folder
4. ✅ Wait 2-3 minutes for delivery
5. ✅ Check server console for error messages
6. ✅ Test with `/api/test-email-config` endpoint
7. ✅ Verify all SMTP_* variables are set
8. ✅ Try different email address
9. ✅ Check email service status page
10. ✅ Try different email provider (SendGrid, Mailgun)

## Still Not Working?

**Collect this information:**
1. Server console logs (full output)
2. Browser console logs
3. Response from `/api/test-email-config`
4. Email service being used (Gmail, SendGrid, etc.)
5. Any error messages

**Then:**
- Check email service documentation
- Verify account is in good standing
- Contact email service support
- Try alternative email service

## Success Indicators

✅ Server logs show "✓ Email sent to [email]"
✅ API returns `{ success: true, sentCount: 1 }`
✅ No errors in server console
✅ Email appears in inbox within 2-3 minutes
✅ Test endpoint works successfully
