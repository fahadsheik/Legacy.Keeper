/**
 * Razorpay Test Script
 * 
 * This script tests the Razorpay integration by creating a test order
 * and verifying the signature.
 * 
 * Usage: node scripts/test-razorpay.js
 */

const Razorpay = require('razorpay');
const crypto = require('crypto');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

async function testRazorpayConnection() {
  console.log('🧪 Testing Razorpay Connection...\n');

  // Check if credentials are set
  if (!razorpay.key_id || !razorpay.key_secret) {
    console.error('❌ Error: Razorpay credentials not found in .env.local');
    console.log('\nPlease add these to your .env.local file:');
    console.log('NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXX');
    console.log('RAZORPAY_KEY_SECRET=YYYYYYYYYYYYYYYY');
    process.exit(1);
  }

  console.log('✅ Credentials found');
  console.log(`   Key ID: ${razorpay.key_id.substring(0, 15)}...`);
  console.log(`   Key Secret: ${razorpay.key_secret.substring(0, 10)}...\n`);

  try {
    // Test 1: Create a test order
    console.log('📝 Test 1: Creating a test order...');
    const order = await razorpay.orders.create({
      amount: 100000, // ₹1000 in paise
      currency: 'INR',
      receipt: `test_receipt_${Date.now()}`,
      notes: {
        test: 'true',
        plan: 'Annual Plan',
      },
    });

    console.log('✅ Order created successfully!');
    console.log(`   Order ID: ${order.id}`);
    console.log(`   Amount: ₹${order.amount / 100}`);
    console.log(`   Currency: ${order.currency}`);
    console.log(`   Status: ${order.status}\n`);

    // Test 2: Verify signature (simulate payment verification)
    console.log('🔐 Test 2: Testing signature verification...');
    const testPaymentId = 'pay_test123456789';
    const testSignature = crypto
      .createHmac('sha256', razorpay.key_secret)
      .update(`${order.id}|${testPaymentId}`)
      .digest('hex');

    console.log('✅ Signature generated successfully!');
    console.log(`   Signature: ${testSignature.substring(0, 20)}...\n`);

    // Test 3: Fetch order details
    console.log('📋 Test 3: Fetching order details...');
    const fetchedOrder = await razorpay.orders.fetch(order.id);
    console.log('✅ Order fetched successfully!');
    console.log(`   Order ID: ${fetchedOrder.id}`);
    console.log(`   Status: ${fetchedOrder.status}\n`);

    // Summary
    console.log('🎉 All tests passed!');
    console.log('\n📌 Next Steps:');
    console.log('1. Start your Next.js dev server: npm run dev');
    console.log('2. Navigate to: http://localhost:3000/trial-expired');
    console.log('3. Click "Upgrade Now" to test the payment flow');
    console.log('4. Use test card: 4111 1111 1111 1111');
    console.log('5. CVV: 123, Expiry: 12/25\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.statusCode === 401) {
      console.log('\n💡 This usually means:');
      console.log('   - Your API keys are incorrect');
      console.log('   - You\'re using Live keys instead of Test keys');
      console.log('   - The Key Secret doesn\'t match the Key ID');
    }
    
    console.log('\n🔍 Troubleshooting:');
    console.log('1. Go to https://dashboard.razorpay.com/');
    console.log('2. Make sure "Test Mode" is enabled (top-left)');
    console.log('3. Go to Settings → API Keys');
    console.log('4. Copy the Test Key ID and Key Secret');
    console.log('5. Update your .env.local file\n');
    
    process.exit(1);
  }
}

// Run the test
testRazorpayConnection();
