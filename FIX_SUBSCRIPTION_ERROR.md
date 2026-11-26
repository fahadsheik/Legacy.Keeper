# Fix "Failed to Record Subscription" Error

## Problem

The error "Failed to record subscription" occurs because the `subscriptions` collection doesn't exist in PocketBase.

## Solution

Run the setup script to create the collection.

---

## Step 1: Make Sure PocketBase is Running

```bash
# Check if PocketBase is running
# You should be able to access: http://127.0.0.1:8090/_/

# If not running, start it:
./pocketbase serve
```

## Step 2: Run the Setup Script

```bash
node scripts/setup-subscriptions-collection.js
```

### Expected Output:

```
🔧 Setting up subscriptions collection in PocketBase...

🔐 Authenticating as admin...
✅ Authenticated successfully

🔍 Checking if subscriptions collection exists...
📝 Subscriptions collection does not exist, creating...

✅ Subscriptions collection created successfully!
   Collection ID: xxxxxxxxxxxxx
   Collection Name: subscriptions

📋 Schema:
   - user_email (email, required)
   - plan_type (text, required)
   - start_date (date, required)
   - end_date (date, required)
   - status (select: active/expired/cancelled, required)
   - payment_id (text, required)
   - amount (number, required)
   - currency (text, required)
   - auto_renewal (bool, optional)

🔒 Permissions:
   - List: Users can list their own subscriptions
   - View: Users can view their own subscriptions
   - Create: Server only (null rule)
   - Update: Server only (null rule)
   - Delete: Server only (null rule)

🎉 Setup completed successfully!
```

## Step 3: Restart Your Dev Server

```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

## Step 4: Try Payment Again

1. Go to: http://localhost:3000/trial-expired
2. Click "Subscribe for ₹1,000/year"
3. Use UPI: `success@razorpay`
4. Complete payment
5. ✅ Should now succeed!

---

## Troubleshooting

### Error: "PocketBase admin credentials not found"

**Solution:**
Check your `.env.local` has:
```
POCKETBASE_ADMIN_EMAIL=admin@legacykeeper.com
POCKETBASE_ADMIN_PASSWORD=changeme_admin_password
```

### Error: "Authentication failed" (401)

**Solution:**
1. Check admin credentials are correct
2. Try logging into PocketBase admin UI: http://127.0.0.1:8090/_/
3. If you can't log in, reset the admin password

### Error: "PocketBase is not running" (404)

**Solution:**
1. Start PocketBase: `./pocketbase serve`
2. Check it's accessible: http://127.0.0.1:8090/_/
3. Run the setup script again

### Script Runs But Collection Not Created

**Solution:**
1. Check PocketBase admin UI: http://127.0.0.1:8090/_/
2. Go to "Collections"
3. Look for "subscriptions" collection
4. If it exists, the script worked
5. If not, check the error message

---

## Verify Collection Was Created

### Option 1: PocketBase Admin UI

1. Go to: http://127.0.0.1:8090/_/
2. Log in with admin credentials
3. Click "Collections" in sidebar
4. You should see "subscriptions" collection

### Option 2: Check via API

```bash
# Get all collections
curl http://127.0.0.1:8090/api/collections
```

Look for a collection with `name: "subscriptions"`

---

## What This Collection Does

The `subscriptions` collection stores:
- User's email
- Plan type (paid/trial)
- Subscription start and end dates
- Payment status (active/expired/cancelled)
- Razorpay payment ID
- Amount paid
- Currency
- Auto-renewal setting

This allows you to:
- Track user subscriptions
- Check subscription status
- Handle renewals
- View payment history
- Manage subscription lifecycle

---

## After Setup

Once the collection is created:

1. ✅ Payments will be recorded successfully
2. ✅ User subscription status will be updated
3. ✅ You can view subscriptions in PocketBase admin UI
4. ✅ Users can access their subscription details

---

## Quick Test

After running the setup script, test the payment flow:

1. Go to trial-expired page
2. Click Subscribe
3. Complete payment with UPI: `success@razorpay`
4. Check server logs for:
   ```
   [PAYMENT_VERIFY] Subscription created: sub_xxxxx
   [PAYMENT_VERIFY] ✅ Payment verification completed successfully
   ```
5. Check PocketBase admin UI → Collections → subscriptions
6. You should see a new subscription record

---

**Ready?** Run the setup script now:

```bash
node scripts/setup-subscriptions-collection.js
```
