# Razorpay Quick Reference Card

Quick reference for testing Razorpay integration.

---

## 🔑 Setup (One-time)

```bash
# 1. Get API keys from https://dashboard.razorpay.com/
#    Settings → API Keys → Generate Test Key

# 2. Add to .env.local
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXX
RAZORPAY_KEY_SECRET=YYYYYYYYYYYYYYYY

# 3. Restart server
npm run dev
```

---

## 🧪 Quick Test

```bash
# Run test script
node scripts/test-razorpay.js

# Expected: ✅ All tests passed!
```

---

## 💳 Test Cards

| Purpose | Card Number | CVV | Expiry |
|---------|-------------|-----|--------|
| ✅ Success | `4111 1111 1111 1111` | 123 | 12/25 |
| ❌ Failure | `4000 0000 0000 0002` | 123 | 12/25 |
| 🔐 3D Secure | `4000 0027 6000 3184` | 123 | 12/25 |

---

## 📱 Test UPI

| UPI ID | Result |
|--------|--------|
| `success@razorpay` | ✅ Success |
| `failure@razorpay` | ❌ Failure |

---

## 🌐 Test Flow

1. Go to: `http://localhost:3000/trial-expired`
2. Click **"Upgrade Now"**
3. Enter test card: `4111 1111 1111 1111`
4. CVV: `123`, Expiry: `12/25`
5. Click **Pay**
6. ✅ Payment should succeed

---

## 🔍 Verify

### In Razorpay Dashboard
- Go to: https://dashboard.razorpay.com/
- Click **"Payments"**
- See your test payment

### In Your Database
- Check `subscriptions` table → new record
- Check `users` table → `plan_type` = "paid"

---

## ⚠️ Common Issues

| Issue | Solution |
|-------|----------|
| Modal doesn't open | Check `NEXT_PUBLIC_RAZORPAY_KEY_ID` |
| Order creation fails | Check `RAZORPAY_KEY_SECRET` |
| 401 error | Use Test keys (start with `rzp_test_`) |
| Signature invalid | Restart server after updating `.env.local` |

---

## 📚 Full Guide

See `RAZORPAY_TESTING_GUIDE.md` for complete documentation.

---

## 🔗 Quick Links

- Dashboard: https://dashboard.razorpay.com/
- Test Cards: https://razorpay.com/docs/payments/payments/test-card-details/
- API Docs: https://razorpay.com/docs/api/
