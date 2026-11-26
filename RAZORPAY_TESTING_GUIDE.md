# Razorpay Testing Guide

Complete guide to set up and test Razorpay payment integration in Legacy Keeper.

---

## 📋 Table of Contents

1. [Get Razorpay API Keys](#1-get-razorpay-api-keys)
2. [Configure Your Application](#2-configure-your-application)
3. [Run Test Script](#3-run-test-script)
4. [Test Payment Flow in Browser](#4-test-payment-flow-in-browser)
5. [Test Cards & Payment Methods](#5-test-cards--payment-methods)
6. [Verify Payments in Dashboard](#6-verify-payments-in-dashboard)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Get Razorpay API Keys

### Step 1.1: Create Account
1. Go to https://razorpay.com/
2. Click **"Sign Up"** (top right)
3. Fill in your details:
   - Email address
   - Password
   - Business name
   - Phone number
4. Verify your email and phone number

### Step 1.2: Access Dashboard
1. Log in to https://dashboard.razorpay.com/
2. You'll see the Razorpay Dashboard

### Step 1.3: Get Test API Keys
1. **IMPORTANT**: Make sure **"Test Mode"** is selected (top-left corner, blue badge)
2. Go to **Settings** (gear icon) → **API Keys**
3. Click **"Generate Test Key"** if you don't have one
4. You'll see:
   - **Key ID** (starts with `rzp_test_`)
   - **Key Secret** (click "Show" to reveal)
5. **Copy both keys** - you'll need them in the next step

⚠️ **Never use Live keys for testing!** Always use Test keys (they start with `rzp_test_`).

---

## 2. Configure Your Application

### Step 2.1: Update Environment Variables

Open your `.env.local` file and add/update these lines:

```bash
# Razorpay Configuration (Test Mode)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXX
RAZORPAY_KEY_SECRET=YYYYYYYYYYYYYYYY
```

Replace:
- `rzp_test_XXXXXXXXXXXX` with your actual Test Key ID
- `YYYYYYYYYYYYYYYY` with your actual Key Secret

### Step 2.2: Restart Development Server

After updating `.env.local`, restart your Next.js server:

```bash
# Stop the current server (Ctrl+C)
# Then restart
npm run dev
# or
pnpm dev
# or
yarn dev
```

---

## 3. Run Test Script

We've created a test script to verify your Razorpay configuration.

### Step 3.1: Install Dependencies (if needed)

```bash
npm install dotenv
# or
pnpm add dotenv
```

### Step 3.2: Run the Test Script

```bash
node scripts/test-razorpay.js
```

### Step 3.3: Expected Output

If everything is configured correctly, you should see:

```
🧪 Testing Razorpay Connection...

✅ Credentials found
   Key ID: rzp_test_XXXXX...
   Key Secret: YYYYYYYYYY...

📝 Test 1: Creating a test order...
✅ Order created successfully!
   Order ID: order_XXXXXXXXXXXX
   Amount: ₹1000
   Currency: INR
   Status: created

🔐 Test 2: Testing signature verification...
✅ Signature generated successfully!
   Signature: abc123...

📋 Test 3: Fetching order details...
✅ Order fetched successfully!
   Order ID: order_XXXXXXXXXXXX
   Status: created

🎉 All tests passed!
```

If you see errors, check the [Troubleshooting](#7-troubleshooting) section.

---

## 4. Test Payment Flow in Browser

### Step 4.1: Access Payment Page

1. Make sure your dev server is running: `npm run dev`
2. Navigate to: http://localhost:3000/trial-expired
3. You should see the trial expired page with payment options

### Step 4.2: Initiate Payment

1. Click **"Upgrade Now"** or the payment button
2. The Razorpay checkout modal should open
3. You'll see payment options:
   - Cards
   - UPI
   - Net Banking
   - Wallets

### Step 4.3: Complete Test Payment

Choose one of the test methods below to complete the payment.

---

## 5. Test Cards & Payment Methods

### 5.1 Credit/Debit Cards

#### ✅ Successful Payment
```
Card Number: 4111 1111 1111 1111
CVV: 123 (any 3 digits)
Expiry: 12/25 (any future date)
Name: Test User (any name)
```

#### ❌ Failed Payment
```
Card Number: 4000 0000 0000 0002
CVV: 123
Expiry: 12/25
Name: Test User
```

#### ⏳ Payment Requires Authentication (3D Secure)
```
Card Number: 4000 0027 6000 3184
CVV: 123
Expiry: 12/25
Name: Test User
```

#### 💳 Other Test Cards

| Scenario | Card Number | Result |
|----------|-------------|--------|
| Success | 4111 1111 1111 1111 | Payment succeeds |
| Success (Visa) | 4012 8888 8888 1881 | Payment succeeds |
| Success (Mastercard) | 5555 5555 5555 4444 | Payment succeeds |
| Failure | 4000 0000 0000 0002 | Payment fails |
| Insufficient Funds | 4000 0000 0000 9995 | Insufficient funds |
| Lost Card | 4000 0000 0000 9987 | Card lost |
| Stolen Card | 4000 0000 0000 9979 | Card stolen |

### 5.2 UPI

1. Select **UPI** in the payment modal
2. Enter one of these test UPI IDs:

| UPI ID | Result |
|--------|--------|
| `success@razorpay` | Payment succeeds |
| `failure@razorpay` | Payment fails |

3. Click **Pay**
4. The payment will be simulated instantly

### 5.3 Net Banking

1. Select **Net Banking**
2. Choose any bank from the list
3. You'll be redirected to a test page
4. Click **Success** or **Failure** to simulate the outcome
5. You'll be redirected back to your app

### 5.4 Wallets

1. Select a wallet (Paytm, PhonePe, etc.)
2. You'll be redirected to a test page
3. Click **Success** to simulate successful payment
4. You'll be redirected back to your app

---

## 6. Verify Payments in Dashboard

### Step 6.1: Check Razorpay Dashboard

1. Go to https://dashboard.razorpay.com/
2. Make sure **"Test Mode"** is enabled
3. Click **"Payments"** in the left sidebar
4. You should see your test payments listed

### Step 6.2: Check Payment Details

Click on any payment to see:
- Payment ID
- Order ID
- Amount
- Status (captured, failed, etc.)
- Payment method used
- Timestamp

### Step 6.3: Check Your Application Database

After a successful payment, verify in your database:

1. Check the `subscriptions` table:
   - New record should be created
   - `status` should be "active"
   - `payment_id` should match Razorpay payment ID

2. Check the `users` table:
   - `plan_type` should be "paid"
   - `subscription_status` should be "active"
   - `renewal_date` should be 1 year from now
   - `trial_expiry` should be null

---

## 7. Troubleshooting

### Issue: "Razorpay SDK failed to load"

**Cause**: Network issue or script blocked

**Solution**:
1. Check your internet connection
2. Disable ad blockers or browser extensions
3. Try a different browser
4. Check browser console for errors

### Issue: "Failed to create Razorpay order"

**Cause**: Invalid API credentials or server error

**Solution**:
1. Verify your API keys in `.env.local`
2. Make sure you're using **Test keys** (start with `rzp_test_`)
3. Restart your dev server after updating `.env.local`
4. Check server console for detailed error messages

### Issue: "Invalid payment signature"

**Cause**: Key Secret mismatch

**Solution**:
1. Verify `RAZORPAY_KEY_SECRET` in `.env.local`
2. Make sure the Key Secret matches the Key ID
3. Regenerate API keys if needed:
   - Go to Dashboard → Settings → API Keys
   - Click "Regenerate Test Key"
   - Update `.env.local` with new keys

### Issue: Payment succeeds but subscription not activated

**Cause**: Database update failed

**Solution**:
1. Check server console for errors
2. Verify PocketBase is running
3. Check database connection
4. Look for errors in `/registration/api/route.ts`

### Issue: "Authentication failed" (401 error)

**Cause**: Wrong API keys or using Live keys in Test mode

**Solution**:
1. Go to Razorpay Dashboard
2. Make sure **"Test Mode"** is enabled (top-left)
3. Go to Settings → API Keys
4. Copy the **Test** Key ID and Key Secret
5. Update `.env.local`
6. Restart dev server

### Issue: Payment modal doesn't open

**Cause**: Missing or incorrect Key ID

**Solution**:
1. Check `NEXT_PUBLIC_RAZORPAY_KEY_ID` in `.env.local`
2. Make sure it starts with `rzp_test_`
3. Restart dev server
4. Clear browser cache
5. Check browser console for errors

---

## 8. Testing Checklist

Use this checklist to ensure complete testing:

- [ ] API keys configured in `.env.local`
- [ ] Test script runs successfully
- [ ] Dev server restarted after config changes
- [ ] Payment modal opens when clicking "Upgrade Now"
- [ ] Successful card payment (4111 1111 1111 1111)
- [ ] Failed card payment (4000 0000 0000 0002)
- [ ] UPI payment with `success@razorpay`
- [ ] Net Banking payment simulation
- [ ] Payment appears in Razorpay Dashboard
- [ ] Subscription record created in database
- [ ] User plan updated to "paid"
- [ ] Trial expiry cleared
- [ ] Renewal date set correctly (1 year from now)

---

## 9. Next Steps

After successful testing:

1. **For Production**:
   - Get KYC verified on Razorpay
   - Generate Live API keys
   - Update production environment variables
   - Test with small real amounts first

2. **Additional Features**:
   - Set up webhooks for payment notifications
   - Implement refund functionality
   - Add payment history page
   - Set up automatic subscription renewal

3. **Monitoring**:
   - Set up alerts for failed payments
   - Monitor payment success rate
   - Track subscription metrics

---

## 10. Useful Links

- **Razorpay Dashboard**: https://dashboard.razorpay.com/
- **Razorpay Docs**: https://razorpay.com/docs/
- **Test Cards**: https://razorpay.com/docs/payments/payments/test-card-details/
- **API Reference**: https://razorpay.com/docs/api/
- **Support**: https://razorpay.com/support/

---

## 11. Common Test Scenarios

### Scenario 1: First-time Payment
1. User on trial expired page
2. Clicks "Upgrade Now"
3. Enters test card details
4. Payment succeeds
5. User redirected to dashboard
6. Subscription activated

### Scenario 2: Payment Failure
1. User initiates payment
2. Enters failed card (4000 0000 0000 0002)
3. Payment fails
4. Error message shown
5. User can retry

### Scenario 3: Payment Abandonment
1. User opens payment modal
2. Closes modal without paying
3. Error message shown
4. User can retry later

### Scenario 4: Multiple Payment Attempts
1. First payment fails
2. User retries with different card
3. Second payment succeeds
4. Only one subscription created

---

**Need Help?**

If you encounter issues not covered here:
1. Check server console logs
2. Check browser console logs
3. Review Razorpay Dashboard for payment details
4. Contact Razorpay support if needed
