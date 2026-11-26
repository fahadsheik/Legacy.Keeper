# Razorpay API Sample Calls

Sample API calls for testing Razorpay integration directly.

---

## Prerequisites

Replace these placeholders:
- `YOUR_KEY_ID` - Your Razorpay Test Key ID (starts with `rzp_test_`)
- `YOUR_KEY_SECRET` - Your Razorpay Key Secret

---

## 1. Create Order (via your API)

```bash
curl -X POST http://localhost:3000/registration/api \
  -H "Content-Type: application/json" \
  -d '{
    "plan": "Annual Plan",
    "price": 1000,
    "currency": "INR"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "orderId": "order_XXXXXXXXXXXX",
  "amount": 100000,
  "currency": "INR"
}
```

---

## 2. Create Order (directly via Razorpay API)

```bash
curl -X POST https://api.razorpay.com/v1/orders \
  -u YOUR_KEY_ID:YOUR_KEY_SECRET \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100000,
    "currency": "INR",
    "receipt": "receipt_test_123",
    "notes": {
      "plan": "Annual Plan"
    }
  }'
```

**Expected Response:**
```json
{
  "id": "order_XXXXXXXXXXXX",
  "entity": "order",
  "amount": 100000,
  "amount_paid": 0,
  "amount_due": 100000,
  "currency": "INR",
  "receipt": "receipt_test_123",
  "status": "created",
  "attempts": 0,
  "notes": {
    "plan": "Annual Plan"
  },
  "created_at": 1234567890
}
```

---

## 3. Fetch Order Details

```bash
curl -X GET https://api.razorpay.com/v1/orders/ORDER_ID \
  -u YOUR_KEY_ID:YOUR_KEY_SECRET
```

Replace `ORDER_ID` with the actual order ID from step 1 or 2.

**Expected Response:**
```json
{
  "id": "order_XXXXXXXXXXXX",
  "entity": "order",
  "amount": 100000,
  "amount_paid": 0,
  "amount_due": 100000,
  "currency": "INR",
  "receipt": "receipt_test_123",
  "status": "created",
  "attempts": 0,
  "notes": {},
  "created_at": 1234567890
}
```

---

## 4. Fetch All Orders

```bash
curl -X GET https://api.razorpay.com/v1/orders \
  -u YOUR_KEY_ID:YOUR_KEY_SECRET
```

**Expected Response:**
```json
{
  "entity": "collection",
  "count": 10,
  "items": [
    {
      "id": "order_XXXXXXXXXXXX",
      "entity": "order",
      "amount": 100000,
      "currency": "INR",
      "status": "created",
      ...
    }
  ]
}
```

---

## 5. Fetch Payment Details

```bash
curl -X GET https://api.razorpay.com/v1/payments/PAYMENT_ID \
  -u YOUR_KEY_ID:YOUR_KEY_SECRET
```

Replace `PAYMENT_ID` with the actual payment ID after completing a test payment.

**Expected Response:**
```json
{
  "id": "pay_XXXXXXXXXXXX",
  "entity": "payment",
  "amount": 100000,
  "currency": "INR",
  "status": "captured",
  "order_id": "order_XXXXXXXXXXXX",
  "method": "card",
  "captured": true,
  "card": {
    "id": "card_XXXXXXXXXXXX",
    "entity": "card",
    "name": "Test User",
    "last4": "1111",
    "network": "Visa",
    "type": "credit"
  },
  "created_at": 1234567890
}
```

---

## 6. Fetch All Payments

```bash
curl -X GET https://api.razorpay.com/v1/payments \
  -u YOUR_KEY_ID:YOUR_KEY_SECRET
```

**Expected Response:**
```json
{
  "entity": "collection",
  "count": 10,
  "items": [
    {
      "id": "pay_XXXXXXXXXXXX",
      "entity": "payment",
      "amount": 100000,
      "currency": "INR",
      "status": "captured",
      ...
    }
  ]
}
```

---

## 7. Verify Payment Signature (Node.js)

```javascript
const crypto = require('crypto');

const orderId = 'order_XXXXXXXXXXXX';
const paymentId = 'pay_XXXXXXXXXXXX';
const signature = 'received_signature_from_razorpay';
const keySecret = 'YOUR_KEY_SECRET';

// Generate expected signature
const expectedSignature = crypto
  .createHmac('sha256', keySecret)
  .update(orderId + '|' + paymentId)
  .digest('hex');

// Verify
if (expectedSignature === signature) {
  console.log('✅ Signature verified!');
} else {
  console.log('❌ Signature verification failed!');
}
```

---

## 8. Verify Payment (via your API)

```bash
curl -X PATCH http://localhost:3000/registration/api \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "order_XXXXXXXXXXXX",
    "payment_id": "pay_XXXXXXXXXXXX",
    "signature": "generated_signature",
    "plan": "Annual Plan"
  }'
```

**Expected Response:**
```json
{
  "success": true
}
```

---

## 9. Create Refund

```bash
curl -X POST https://api.razorpay.com/v1/payments/PAYMENT_ID/refund \
  -u YOUR_KEY_ID:YOUR_KEY_SECRET \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100000,
    "speed": "normal",
    "notes": {
      "reason": "Test refund"
    }
  }'
```

**Expected Response:**
```json
{
  "id": "rfnd_XXXXXXXXXXXX",
  "entity": "refund",
  "amount": 100000,
  "currency": "INR",
  "payment_id": "pay_XXXXXXXXXXXX",
  "status": "processed",
  "speed_processed": "normal",
  "created_at": 1234567890
}
```

---

## 10. Fetch Refund Details

```bash
curl -X GET https://api.razorpay.com/v1/refunds/REFUND_ID \
  -u YOUR_KEY_ID:YOUR_KEY_SECRET
```

**Expected Response:**
```json
{
  "id": "rfnd_XXXXXXXXXXXX",
  "entity": "refund",
  "amount": 100000,
  "currency": "INR",
  "payment_id": "pay_XXXXXXXXXXXX",
  "status": "processed",
  "created_at": 1234567890
}
```

---

## Testing with Postman

### Import Collection

1. Open Postman
2. Click **Import**
3. Create a new collection: "Razorpay Test"
4. Add the above requests as separate requests
5. Set up environment variables:
   - `base_url`: `http://localhost:3000`
   - `razorpay_key_id`: Your Test Key ID
   - `razorpay_key_secret`: Your Key Secret

### Authorization

For Razorpay API calls:
1. Go to **Authorization** tab
2. Select **Basic Auth**
3. Username: `{{razorpay_key_id}}`
4. Password: `{{razorpay_key_secret}}`

---

## Error Responses

### 400 Bad Request
```json
{
  "error": {
    "code": "BAD_REQUEST_ERROR",
    "description": "The request is invalid",
    "field": "amount"
  }
}
```

### 401 Unauthorized
```json
{
  "error": {
    "code": "BAD_REQUEST_ERROR",
    "description": "Authentication failed"
  }
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to create Razorpay order"
}
```

---

## Rate Limits

Razorpay Test Mode:
- **No rate limits** for test API calls
- Unlimited test transactions

Razorpay Live Mode:
- **1000 requests per minute** per API key
- Contact support for higher limits

---

## Useful Tips

1. **Save Order IDs**: After creating an order, save the `order_id` for verification
2. **Test Webhooks**: Use ngrok to test webhooks locally
3. **Check Logs**: Always check server console for detailed error messages
4. **Use Test Mode**: Never use Live keys for testing
5. **Clear Cache**: Clear browser cache if payment modal doesn't update

---

## Next Steps

1. Test all API endpoints
2. Verify database updates
3. Test error scenarios
4. Set up webhooks
5. Implement refund flow

---

**Full Documentation**: See `RAZORPAY_TESTING_GUIDE.md`
