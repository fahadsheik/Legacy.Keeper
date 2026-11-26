import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import crypto from "crypto";
import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

interface OrderRequestBody {
  plan: string;
  price: number;
  currency: string;
}

export async function POST(req: NextRequest) {
  const start = process.hrtime(); // Start timing
  try {
    // Check if Razorpay is configured
    if (!razorpay.key_id || !razorpay.key_secret) {
      console.error('[RAZORPAY_ERROR] Razorpay credentials not configured');
      return NextResponse.json(
        { error: "Payment system not configured. Please contact support." },
        { status: 500 },
      );
    }

    const body: OrderRequestBody = await req.json();

    //  Validate inputs
    if (!body.plan || typeof body.plan !== "string") {
      return NextResponse.json({ error: "Plan is required" }, { status: 400 });
    }

    // Enforce ₹1000/year pricing — ignore client-supplied price
    const PLAN_PRICE_INR = 1000;
    body.price = PLAN_PRICE_INR;
    body.currency = "INR";

    if (!body.currency || typeof body.currency !== "string") {
      return NextResponse.json(
        { error: "Currency is required" },
        { status: 400 },
      );
    }

    // Prepare Razorpay order
    const options = {
      amount: Math.round(body.price * 100), // Convert to paise
      currency: body.currency,
      receipt: `receipt_${body.plan}_${Date.now()}`,
      notes: {
        plan: body.plan,
      },
    };

    console.log('[RAZORPAY] Creating order with options:', {
      amount: options.amount,
      currency: options.currency,
      receipt: options.receipt,
    });

    const order = await razorpay.orders.create(options);

    console.log('[RAZORPAY] Order created successfully:', {
      orderId: order.id,
      amount: order.amount,
      status: order.status,
    });

    // Performance log
    const [sec, nano] = process.hrtime(start);
    const ms = (sec * 1e3 + nano / 1e6).toFixed(2);
    if (process.env.NODE_ENV !== "production") {
      console.log(
        `[Performance] /registration/route.ts: order creation took ${ms}ms`,
      );
    }

    // Return order info to frontend
    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      { status: 200 },
    );
  } catch (error: any) {
    const [sec, nano] = process.hrtime(start);
    const ms = (sec * 1e3 + nano / 1e6).toFixed(2);
    console.error(
      `[RAZORPAY_ERROR] [Performance] /registration/route.ts: failed after ${ms}ms`,
    );
    console.error('[RAZORPAY_ERROR] Error details:', {
      message: error?.message,
      statusCode: error?.statusCode,
      error: error?.error,
      stack: error?.stack,
    });
    return NextResponse.json(
      { 
        error: "Failed to create Razorpay order",
        details: process.env.NODE_ENV === "development" ? error?.message : undefined,
      },
      { status: 500 },
    );
  }
}

// POST /registration/verify-payment
export async function PATCH(req: NextRequest) {
  const start = process.hrtime();
  try {
    const { order_id, payment_id, signature, plan } = await req.json();

    console.log('[PAYMENT_VERIFY] Received verification request:', {
      order_id,
      payment_id,
      signature: signature?.substring(0, 20) + '...',
      plan,
    });

    if (!order_id || !payment_id || !signature) {
      console.error('[PAYMENT_VERIFY] Missing required fields');
      return NextResponse.json(
        { success: false, error: "Missing payment verification fields" },
        { status: 400 },
      );
    }

    // Check if key secret is available
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error('[PAYMENT_VERIFY] RAZORPAY_KEY_SECRET not found in environment');
      return NextResponse.json(
        { success: false, error: "Payment system configuration error" },
        { status: 500 },
      );
    }

    // Verify signature
    const signaturePayload = order_id + "|" + payment_id;
    console.log('[PAYMENT_VERIFY] Signature payload:', signaturePayload);
    
    const generated_signature = crypto
      .createHmac("sha256", keySecret)
      .update(signaturePayload)
      .digest("hex");

    console.log('[PAYMENT_VERIFY] Generated signature:', generated_signature.substring(0, 20) + '...');
    console.log('[PAYMENT_VERIFY] Received signature:', signature.substring(0, 20) + '...');

    const isValid = generated_signature === signature;
    console.log('[PAYMENT_VERIFY] Signature valid:', isValid);

    const [sec, nano] = process.hrtime(start);
    const ms = (sec * 1e3 + nano / 1e6).toFixed(2);
    if (process.env.NODE_ENV !== "production") {
      console.log(
        `[Performance] /registration/route.ts: payment verification took ${ms}ms`,
      );
    }

    if (!isValid) {
      console.error('[PAYMENT_VERIFY] Signature verification failed');
      return NextResponse.json(
        { success: false, error: "Invalid payment signature" },
        { status: 400 },
      );
    }

    // Get current user
    console.log('[PAYMENT_VERIFY] Getting user from cookie...');
    const user = await getUserFromCookie();
    const pb = getPocketBase();

    if (!user) {
      console.error('[PAYMENT_VERIFY] User not authenticated');
      return NextResponse.json(
        { success: false, error: "User not authenticated" },
        { status: 401 },
      );
    }

    console.log('[PAYMENT_VERIFY] User authenticated:', { userId: user.id, email: user.email });

    // Calculate subscription dates — always 1 year (₹1000/year plan)
    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(startDate.getFullYear() + 1);

    console.log('[PAYMENT_VERIFY] Creating subscription record...');
    // Insert subscription record
    try {
      const subscription = await pb.collection("subscriptions").create({
        user_email: user.email,
        plan_type: "paid",
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        status: "active",
        payment_id: payment_id,
        amount: 1000,
        currency: "INR",
        auto_renewal: false,
      });
      console.log('[PAYMENT_VERIFY] Subscription created:', subscription.id);
    } catch (insertError: any) {
      console.error("[PAYMENT_VERIFY] Error inserting subscription:", {
        message: insertError?.message,
        data: insertError?.data,
        status: insertError?.status,
        response: insertError?.response,
      });
      
      // Check if it's a "collection not found" error
      if (insertError?.status === 404 || insertError?.message?.includes('not found')) {
        console.error('[PAYMENT_VERIFY] ❌ Subscriptions collection does not exist!');
        console.error('[PAYMENT_VERIFY] Run: node scripts/setup-subscriptions-collection.js');
        return NextResponse.json(
          { success: false, error: "Database not configured. Please contact support." },
          { status: 500 },
        );
      }
      
      return NextResponse.json(
        { success: false, error: "Failed to record subscription" },
        { status: 500 },
      );
    }

    // Update user: mark as paid, clear trial fields, set renewal date
    console.log('[PAYMENT_VERIFY] Updating user record...');
    try {
      await pb.collection("users").update(user.id, {
        plan_type: "paid",
        subscription_status: "active",
        renewal_date: endDate.toISOString(),
        trial_expiry: null,
      });
      console.log('[PAYMENT_VERIFY] User updated successfully');
    } catch (userUpdateError: any) {
      console.error("[PAYMENT_VERIFY] Error updating user:", {
        message: userUpdateError?.message,
        data: userUpdateError?.data,
        status: userUpdateError?.status,
      });
      // Don't fail the request if user update fails - subscription is already created
    }

    console.log('[PAYMENT_VERIFY] ✅ Payment verification completed successfully');
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    const [sec, nano] = process.hrtime(start);
    const ms = (sec * 1e3 + nano / 1e6).toFixed(2);
    console.error(
      `[PAYMENT_VERIFY_ERROR] Failed after ${ms}ms`,
    );
    console.error('[PAYMENT_VERIFY_ERROR] Error details:', {
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
    });
    return NextResponse.json(
      { success: false, error: "Failed to verify payment" },
      { status: 500 },
    );
  }
}
