# Razorpay Error Fixed - Troubleshooting Guide

## What Was Wrong?

The error "Something went wrong. Please try again." was caused by missing environment variable configuration.

### Issue
The server-side code was looking for `RAZORPAY_KEY_ID` but only `NEXT_PUBLIC_RAZORPAY_KEY_ID` was defined in `.env.local`.

### Fix Applied
1. Added `RAZORPAY_KEY_ID` to `.env.local` (server-side variable)
2. Updated code to fallback to `NEXT_PUBLIC_RAZORPAY_KEY_ID` if needed
3. Added comprehensive error logging to help diagnose future issues

---

## Next Steps

### 1. Restart Your Development Server

**IMPORTANT**: You must restart your server for the environment variable changes to take effect.

```bash
# Stop the current server (Ctrl+C)
# Then restart
npm run dev
# or
pnpm dev
```

### 2. Test the Payment Flow

1. Go to: http://localhost:3000/trial-expired
2. Click **"Subscribe for ₹1,000/year"**
3. The Razorpay modal should now open
4. Use test card: `4111 1111 1111 1111`
5. CVV: `123`, Expiry: `12/25`
6. Click **Pay**

### 3. Check Server Logs

Now you'll see detailed logs in your terminal:

```
[RAZORPAY] Creating order with options: { amount: 100000, currency: 'INR', receipt: 'receipt_...' }
[RAZORPAY] Order created successfully: { orderId: 'order_...', amount: 100000, status: 'created' }
[PAYMENT] Creating order...
[PAYMENT] Order response: { success: true, orderId: 'order_...' }
[PAYMENT] Opening Razorpay checkout...
[PAYMENT] Payment successful, verifying...
[PAYMENT] Verification response: { success: true }
[PAYMENT] Payment verified successfully!
```

---

## If You Still See Errors

### Error: "Payment system not configured"

**Cause**: Razorpay credentials are missing or invalid

**Solution**:
1. Check `.env.local` has both:
   ```
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   ```
2. Restart your dev server
3. Check server console for `[RAZORPAY_ERROR]` messages

### Error: "Failed to create Razorpay order"

**Cause**: Invalid API credentials or Razorpay API error

**Solution**:
1. Check server console for detailed error message
2. Verify your API keys are correct:
   - Go to https://dashboard.razorpay.com/
   - Make sure "Test Mode" is enabled
   - Go to Settings → API Keys
   - Verify Key ID and Key Secret match your `.env.local`
3. Try regenerating your API keys if needed

### Error: "Razorpay SDK failed to load"

**Cause**: Network issue or script blocked

**Solution**:
1. Check your internet connection
2. Disable ad blockers
3. Check browser console for errors
4. Try a different browser

### Error: "Payment verification failed"

**Cause**: Signature mismatch or database error

**Solution**:
1. Check server console for detailed error
2. Verify `RAZORPAY_KEY_SECRET` is correct
3. Check PocketBase is running
4. Check database connection

---

## Debugging Tips

### 1. Check Browser Console

Open browser DevTools (F12) and look for:
- `[PAYMENT]` logs showing the payment flow
- Any JavaScript errors
- Network tab showing API calls

### 2. Check Server Console

Look for:
- `[RAZORPAY]` logs showing order creation
- `[RAZORPAY_ERROR]` logs showing errors
- `[PAYMENT_VERIFY_ERROR]` logs showing verification errors

### 3. Check Razorpay Dashboard

1. Go to https://dashboard.razorpay.com/
2. Make sure "Test Mode" is enabled
3. Click "Payments" to see if orders are being created
4. Check order status and error messages

---

## Environment Variables Reference

Your `.env.local` should have:

```bash
# Razorpay Configuration (for payments)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_SqNEF7xVfHRbgi  # Client-side
RAZORPAY_KEY_ID=rzp_test_SqNEF7xVfHRbgi              # Server-side
RAZORPAY_KEY_SECRET=erhobX5cP0YS9ua8rJK2pbtp        # Server-side (secret)
```

**Note**: 
- `NEXT_PUBLIC_*` variables are exposed to the browser
- Non-prefixed variables are server-side only
- Never commit `.env.local` to git (it's in `.gitignore`)

---

## Testing Checklist

After restarting your server, verify:

- [ ] Server starts without errors
- [ ] Navigate to trial-expired page
- [ ] Click "Subscribe" button
- [ ] Razorpay modal opens
- [ ] Enter test card details
- [ ] Payment succeeds
- [ ] See success message
- [ ] Check Razorpay Dashboard for payment
- [ ] Check database for subscription record

---

## Still Having Issues?

1. **Run the test script**:
   ```bash
   node scripts/test-razorpay.js
   ```
   This will verify your Razorpay configuration.

2. **Check the logs**:
   - Browser console (F12)
   - Server terminal
   - Razorpay Dashboard

3. **Verify credentials**:
   - Test Mode enabled in Razorpay Dashboard
   - Correct Key ID and Key Secret
   - Keys match between Dashboard and `.env.local`

4. **Contact Support**:
   - Razorpay Support: https://razorpay.com/support/
   - Check Razorpay Status: https://status.razorpay.com/

---

## Summary of Changes

### Files Modified:

1. **`.env.local`**
   - Added `RAZORPAY_KEY_ID` for server-side use

2. **`app/registration/api/route.ts`**
   - Added fallback for `RAZORPAY_KEY_ID`
   - Added credential validation
   - Added detailed error logging
   - Added console logs for debugging

3. **`hooks/useRazorpayPayment.ts`**
   - Added detailed console logging
   - Improved error messages
   - Better error handling

### What These Changes Do:

- **Better Error Messages**: You'll now see exactly what went wrong
- **Detailed Logging**: Track the payment flow step-by-step
- **Fallback Support**: Works with either environment variable format
- **Easier Debugging**: Console logs help identify issues quickly

---

**Ready to test?** Restart your server and try the payment flow again!
