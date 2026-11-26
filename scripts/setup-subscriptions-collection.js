/**
 * Setup Subscriptions Collection in PocketBase
 * 
 * This script creates the subscriptions collection if it doesn't exist.
 * 
 * Usage: node scripts/setup-subscriptions-collection.js
 */

const PocketBase = require('pocketbase');
require('dotenv').config({ path: '.env.local' });

async function setupSubscriptionsCollection() {
  console.log('🔧 Setting up subscriptions collection in PocketBase...\n');

  const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://127.0.0.1:8090');

  try {
    // Authenticate as admin
    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL;
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error('❌ Error: PocketBase admin credentials not found in .env.local');
      console.log('\nPlease add these to your .env.local file:');
      console.log('POCKETBASE_ADMIN_EMAIL=admin@example.com');
      console.log('POCKETBASE_ADMIN_PASSWORD=your_admin_password');
      process.exit(1);
    }

    console.log('🔐 Authenticating as admin...');
    await pb.admins.authWithPassword(adminEmail, adminPassword);
    console.log('✅ Authenticated successfully\n');

    // Check if subscriptions collection exists
    console.log('🔍 Checking if subscriptions collection exists...');
    let collectionExists = false;
    try {
      await pb.collections.getOne('subscriptions');
      collectionExists = true;
      console.log('✅ Subscriptions collection already exists\n');
    } catch (e) {
      console.log('📝 Subscriptions collection does not exist, creating...\n');
    }

    if (!collectionExists) {
      // Create subscriptions collection
      const collection = await pb.collections.create({
        name: 'subscriptions',
        type: 'base',
        schema: [
          {
            name: 'user_email',
            type: 'email',
            required: true,
          },
          {
            name: 'plan_type',
            type: 'text',
            required: true,
          },
          {
            name: 'start_date',
            type: 'date',
            required: true,
          },
          {
            name: 'end_date',
            type: 'date',
            required: true,
          },
          {
            name: 'status',
            type: 'select',
            required: true,
            options: {
              maxSelect: 1,
              values: ['active', 'expired', 'cancelled'],
            },
          },
          {
            name: 'payment_id',
            type: 'text',
            required: true,
          },
          {
            name: 'amount',
            type: 'number',
            required: true,
          },
          {
            name: 'currency',
            type: 'text',
            required: true,
          },
          {
            name: 'auto_renewal',
            type: 'bool',
            required: false,
          },
        ],
        listRule: '@request.auth.id != "" && user_email = @request.auth.email',
        viewRule: '@request.auth.id != "" && user_email = @request.auth.email',
        createRule: null, // Only server can create
        updateRule: null, // Only server can update
        deleteRule: null, // Only server can delete
      });

      console.log('✅ Subscriptions collection created successfully!');
      console.log('   Collection ID:', collection.id);
      console.log('   Collection Name:', collection.name);
      console.log('\n📋 Schema:');
      console.log('   - user_email (email, required)');
      console.log('   - plan_type (text, required)');
      console.log('   - start_date (date, required)');
      console.log('   - end_date (date, required)');
      console.log('   - status (select: active/expired/cancelled, required)');
      console.log('   - payment_id (text, required)');
      console.log('   - amount (number, required)');
      console.log('   - currency (text, required)');
      console.log('   - auto_renewal (bool, optional)');
      console.log('\n🔒 Permissions:');
      console.log('   - List: Users can list their own subscriptions');
      console.log('   - View: Users can view their own subscriptions');
      console.log('   - Create: Server only (null rule)');
      console.log('   - Update: Server only (null rule)');
      console.log('   - Delete: Server only (null rule)');
    }

    console.log('\n🎉 Setup completed successfully!');
    console.log('\n📌 Next Steps:');
    console.log('1. Restart your Next.js dev server');
    console.log('2. Try the payment flow again');
    console.log('3. The subscription should now be recorded successfully\n');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    
    if (error.status === 401) {
      console.log('\n💡 This usually means:');
      console.log('   - Your admin credentials are incorrect');
      console.log('   - PocketBase is not running');
    }
    
    if (error.status === 404) {
      console.log('\n💡 This usually means:');
      console.log('   - PocketBase is not running');
      console.log('   - The URL is incorrect');
    }
    
    console.log('\n🔍 Troubleshooting:');
    console.log('1. Make sure PocketBase is running');
    console.log('2. Check NEXT_PUBLIC_POCKETBASE_URL in .env.local');
    console.log('3. Verify admin credentials in .env.local');
    console.log('4. Try accessing PocketBase admin UI: http://127.0.0.1:8090/_/\n');
    
    process.exit(1);
  }
}

// Run the setup
setupSubscriptionsCollection();
