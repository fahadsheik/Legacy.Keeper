# Email Notification Troubleshooting Guide

## Issue
Nominees are not receiving email notifications when users add/update data in Finance and Financial Planning subsystems (Transactions, Debts & Loans, Deposits & Investments, etc.)

## System Status
✅ Email notification system is implemented
✅ SMTP is configured with Brevo
✅ Notification calls are in place for all subsystems
✅ View button is working in nominee view page

## Debugging Steps

### Step 1: Check Server Console Logs
When you add a transaction or debt/loan, check your server console (where you run `npm run dev`). You should see detailed logs like:

```
========================================
[Nominee Notification] Starting notification
[Nominee Notification] Item Type: debt/loan
[Nominee Notification] Item Title: Loan with John
[Nominee Notification] Action: added
[Nominee Notification] Category: Finance
========================================
```

**What to look for:**
- Does it say "Found X nominees with immediate access"?
- Does it show your nominee's details?
- Does it say "✓ has access" or "❌ does NOT have access"?
- Are there any error messages?

### Step 2: Verify Nominee Configuration

Go to Dashboard → Nominees and check:

1. **Status**: Must be "accepted" (green badge)
2. **Access Level**: Must be "Immediate Access" (not "After Death")
3. **Access Categories**: Must include:
   - "Finance" for: Transactions, Debts & Loans, Deposits & Investments
   - "Financial Planning" for: Wills, Business Plans

**Common Issue**: If the nominee has "After Death" access, they won't receive emails until the legacy protocol is activated.

### Step 3: Test SMTP Configuration

Visit this URL in your browser while the dev server is running:
```
http://localhost:3000/api/test-email
```

This will send a test email to `rakumuralearnings@gmail.com` (your SMTP_FROM address).

**Expected result**: You should receive an email with subject "Legacy Keeper — SMTP Test"

**If you don't receive it:**
- Check spam folder
- Verify SMTP credentials in `.env.local`
- Check Brevo account status and sending limits

### Step 4: Check Nominee's Email

1. **Verify the email address is correct** in the nominee record
2. **Check spam/junk folder** - emails might be filtered
3. **Check email provider settings** - some providers block automated emails

### Step 5: Manual Test

1. Add a nominee with:
   - Status: Accepted
   - Access Level: Immediate Access
   - Access Categories: Finance ✓
   - Email: Your own email address (for testing)

2. Add a new transaction:
   - Go to Dashboard → Transactions
   - Click "Add Transaction"
   - Fill in details and save

3. Check your email inbox (and spam folder)

### Step 6: Check PocketBase Data

Open PocketBase admin panel at `http://127.0.0.1:8090/_/`

1. Go to Collections → nominees
2. Find your nominee record
3. Check the `access_categories` field:
   - Should be a JSON array like: `["Finance", "Financial Planning"]`
   - NOT a string like: `"Finance"`
   - NOT empty: `[]`

### Step 7: Common Issues and Solutions

#### Issue: "No nominees found with immediate access"
**Solution**: 
- Check nominee status is "accepted"
- Check access_level is "immediate" (not "after_death")

#### Issue: "No eligible nominees for this category"
**Solution**:
- Edit the nominee
- Make sure "Finance" checkbox is checked for transactions/debts/deposits
- Make sure "Financial Planning" checkbox is checked for wills/business plans
- Save the nominee

#### Issue: "Email sent successfully" but no email received
**Solution**:
- Check spam folder
- Test SMTP with `/api/test-email` endpoint
- Verify Brevo account is active and has sending quota
- Check Brevo logs at https://app.brevo.com/

#### Issue: SMTP authentication error
**Solution**:
- Verify credentials in `.env.local`
- Make sure SMTP_PASS is the API key from Brevo (not your Brevo password)
- Check if Brevo account is suspended or has reached limits

## Quick Checklist

Before adding a transaction/debt, verify:

- [ ] Nominee status = "accepted"
- [ ] Nominee access_level = "immediate"
- [ ] Nominee access_categories includes "Finance"
- [ ] Nominee email is correct
- [ ] SMTP test email works (`/api/test-email`)
- [ ] Server console is running and showing logs
- [ ] Check spam folder after adding transaction

## Expected Console Output (Success)

When everything works correctly, you should see:

```
========================================
[Nominee Notification] Starting notification
[Nominee Notification] Item Type: document
[Nominee Notification] Item Title: Salary Payment
[Nominee Notification] Action: added
[Nominee Notification] Category: Finance
========================================

[Nominee Notification] User Name: John Doe
[Nominee Notification] Found 1 nominees with immediate access

[Nominee 1] Name: Jane Smith
[Nominee 1] Email: jane@example.com
[Nominee 1] Status: accepted
[Nominee 1] Access Level: immediate
[Nominee 1] Access Categories (raw): ["Finance","Financial Planning"]

[Nominee Notification] ✓ Jane Smith has access to Finance

[Nominee Notification] 1 eligible nominees for category Finance

[SMTP Config Check]
SMTP_HOST: smtp-relay.brevo.com
SMTP_PORT: 587
SMTP_USER: a528bb001@smtp-brevo.com
SMTP_FROM: rakumuralearnings@gmail.com
SMTP_PASS: ***configured***

[Nominee Notification] 📧 Attempting to send email to jane@example.com
[Nominee Notification] ✅ Email sent successfully to jane@example.com

========================================
[Nominee Notification] Notification process completed
========================================
```

## Still Not Working?

If you've tried all the above and emails still aren't being sent:

1. Share the console logs from when you add a transaction
2. Share a screenshot of the nominee configuration
3. Confirm the test email endpoint works
4. Check if there are any errors in the browser console (F12)

## Contact Support

If the issue persists, provide:
- Console logs from adding a transaction
- Screenshot of nominee configuration
- Result from `/api/test-email` test
- Any error messages
