# Payment Verification Failed - Debugging Guide

## Changes Made

I've added comprehensive logging to help diagnose the "Payment verification failed" error.

### Files Updated:

1. **`app/registration/api/route.ts`**
   - Added detailed logging for signature verification
   - Added validation for RAZORPAY_KEY_SECRET
   - Added logging for database operations
   - Better error messages

2. **`hooks/useRazorpayPayment.ts`**
   - Added logging for payment response
   - Added logging for verification request/response
   - Better error handling

---

## Next Steps

### 1. Restart Your Development Server (REQUIRED)

```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

### 2. Try Payment Again

1. Go to: http://localhost:3000/trial-expired
2. Click "Subscribe for ₹1,000/year"
3. Use UPI: `success@razorpay`
4. Complete the payment

### 3. Check Server Console Logs

You should now see detailed logs like this:

**If Successful:**
```
[PAYMENT_VERIFY] Received verification request: { order_id: '...', payment_id: '...', signature: '...' }
[PAYMENT_VERIFY] Signature payload: order_xxx|pay_xxx
[PAYMENT_VERIFY] Generated signature: abc123...
[PAYMENT_VERIFY] Received signature: abc123...
[PAYMENT_VERIFY] Signature valid: true
[PAYMENT_VERIFY] Getting user from cookie...
[PAYMENT_VERIFY] User authenticated: { userId: '...', email: '...' }
[PAYMENT_VERIFY] Creating subscription record...
[PAYMENT_VERIFY] Subscription created: sub_xxx
[PAYMENT_VERIFY] Updating user record...
[PAYMENT_VERIFY] User updated successfully
[PAYMENT_VERIFY] ✅ Payment verification completed successfully
```

**If Failed:**
```
[PAYMENT_VERIFY_ERROR] Failed after Xms
[PAYMENT_VERIFY_ERROR] Error details: { message: '...', stack: '...' }
```

### 4. Check Browser Console

Open DevTools (F12) and look for:
```
[PAYMENT] Payment successful, verifying...
[PAYMENT] Payment response: { order_id: '...', payment_id: '...', signature: '...' }
[PAYMENT] Verification response status: 200
[PAYMENT] Verification response: { success: true }
[PAYMENT] Payment verified successfully!
```

---

## Common Issues & Solutions

### Issue 1: "RAZORPAY_KEY_SECRET not found"

**Cause**: Environment variable not loaded

**Solution**:
1. Check `.env.local` has:
   ```
   RAZORPAY_KEY_SECRET=erhobX5cP0YS9ua8rJK2pbtp
   ```
2. Restart dev server
3. Try payment again

### Issue 2: "Signature verification failed"

**Cause**: Key Secret mismatch or incorrect signature

**Solution**:
1. Check server logs for:
   - Generated signature
   - Received signature
2. If they don't match:
   - Verify `RAZORPAY_KEY_SECRET` in `.env.local`
   - Make sure it matches your Razorpay Dashboard
   - Restart server

### Issue 3: "User not authenticated"

**Cause**: User session lost or cookie expired

**Solution**:
1. Make sure you're logged in
2. Check browser has cookies enabled
3. Try logging out and back in
4. Try payment again

### Issue 4: "Failed to record subscription"

**Cause**: Database error or PocketBase issue

**Solution**:
1. Check PocketBase is running
2. Check server logs for database error details
3. Verify `subscriptions` collection exists
4. Check collection permissions

### Issue 5: Network Error

**Cause**: API request failed

**Solution**:
1. Check browser console for network errors
2. Check server is running
3. Check API endpoint is accessible
4. Try again

---

## Debugging Checklist

When payment verification fails, check:

- [ ] Server is running
- [ ] `.env.local` has `RAZORPAY_KEY_SECRET`
- [ ] Server restarted after env changes
- [ ] User is logged in
- [ ] PocketBase is running
- [ ] Server console shows detailed logs
- [ ] Browser console shows payment response
- [ ] No network errors in browser DevTools

---

## What to Share if Still Failing

If payment verification still fails after following this guide, share:

1. **Server Console Logs** (from `[PAYMENT_VERIFY]` onwards)
2. **Browser Console Logs** (from `[PAYMENT]` onwards)
3. **Error Message** shown to user
4. **Network Tab** in DevTools showing the PATCH request to `/registration/api`

---

## Expected Flow

### Successful Payment Flow:

1. User clicks "Subscribe"
2. Order created on Razorpay
3. Razorpay modal opens
4. User completes payment
5. Razorpay calls handler with payment details
6. Frontend sends verification request to `/registration/api` (PATCH)
7. Server verifies signature
8. Server creates subscription record
9. Server updates user record
10. Server returns `{ success: true }`
11. Frontend shows success message
12. User redirected to dashboard

### Where It's Failing:

Based on your screenshot, the flow is failing at step 7 (signature verification) or step 8/9 (database operations).

The detailed logs will show exactly where it's failing.

---

## Quick Test

After restarting your server, run this in your browser console while on the payment page:

```javascript
// Check if Razorpay Key ID is loaded
console.log('Razorpay Key ID:', process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);
```

You should see: `rzp_test_SqNEF7xVfHRbgi`

---

**Ready to test?** Restart your server and try the payment again. The detailed logs will help us identify the exact issue!
