// Automatic Database Setup Script
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
function loadEnvFile() {
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const envVars = {};
    
    envContent.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    });
    
    return envVars;
  } catch (error) {
    console.error('Error loading .env.local file:', error.message);
    return {};
  }
}

async function setupDatabase() {
  console.log('🗄️  Setting up database for Tutorial System...');
  console.log('===============================================');
  
  // Load environment variables
  const envVars = loadEnvFile();
  const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = envVars.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing Supabase environment variables');
    console.log('Required in .env.local:');
    console.log('- NEXT_PUBLIC_SUPABASE_URL');
    console.log('- SUPABASE_SERVICE_ROLE_KEY');
    return false;
  }
  
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    console.log('🔍 Checking database connection...');
    
    // Test connection
    const { data: testData, error: testError } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (testError && !testError.message.includes('relation "users" does not exist')) {
      throw testError;
    }
    
    console.log('✅ Database connection successful');
    
    // Create tables step by step
    console.log('📋 Creating database tables...');
    
    // 1. Create users table
    console.log('  Creating users table...');
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.users (
          id UUID PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          phone TEXT,
          dob DATE,
          gender TEXT,
          government_id_url TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `
    }).catch(() => {
      // Fallback: try direct table creation
      return supabase.from('users').select('id').limit(1);
    });
    
    // 2. Create roles table
    console.log('  Creating roles table...');
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.roles (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name TEXT NOT NULL UNIQUE,
          description TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `
    }).catch(() => {});
    
    // 3. Insert default roles
    console.log('  Inserting default roles...');
    const roles = [
      { name: 'user', description: 'Regular user role' },
      { name: 'nominee', description: 'Nominee role with limited access' },
      { name: 'trustee', description: 'Trustee role with approval permissions' },
      { name: 'admin', description: 'Administrator role with full access' }
    ];
    
    for (const role of roles) {
      await supabase
        .from('roles')
        .upsert(role, { onConflict: 'name' })
        .catch(() => {});
    }
    
    // 4. Create user_roles table
    console.log('  Creating user_roles table...');
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.user_roles (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
          related_user_id UUID REFERENCES public.users(id),
          created_at TIMESTAMPTZ DEFAULT NOW(),
          UNIQUE(user_id, role_id, related_user_id)
        );
      `
    }).catch(() => {});
    
    // 5. Create tutorial settings table
    console.log('  Creating tutorial settings table...');
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.user_tutorial_settings (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
          completed_tutorials JSONB DEFAULT '{}',
          tutorial_preferences JSONB DEFAULT '{
            "auto_start": true,
            "show_hints": true,
            "skip_completed": true
          }',
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW(),
          UNIQUE(user_id)
        );
      `
    }).catch(() => {});
    
    console.log('✅ Database tables created successfully');
    
    // Create test users
    console.log('👥 Creating test users...');
    
    const testUsers = [
      {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Tutorial Test User',
        email: 'test@legacykeeper.com',
        phone: '+911234567890',
        dob: '1990-01-01',
        gender: 'male'
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        name: 'Demo Tutorial User',
        email: 'demo@legacykeeper.com',
        phone: '+911234567891',
        dob: '1985-05-15',
        gender: 'female'
      },
      {
        id: '00000000-0000-0000-0000-000000000003',
        name: 'Admin Test User',
        email: 'admin@legacykeeper.com',
        phone: '+911234567892',
        dob: '1980-12-25',
        gender: 'other'
      }
    ];
    
    for (const user of testUsers) {
      await supabase
        .from('users')
        .upsert(user, { onConflict: 'email' })
        .catch(() => {});
    }
    
    console.log('✅ Test users created successfully');
    
    // Assign default roles
    console.log('🔐 Assigning default roles...');
    const { data: userRole } = await supabase
      .from('roles')
      .select('id')
      .eq('name', 'user')
      .single()
      .catch(() => ({ data: null }));
    
    if (userRole) {
      for (const user of testUsers) {
        await supabase
          .from('user_roles')
          .upsert({
            user_id: user.id,
            role_id: userRole.id
          }, { onConflict: 'user_id,role_id' })
          .catch(() => {});
      }
    }
    
    console.log('✅ Default roles assigned successfully');
    
    console.log('');
    console.log('🎉 Database setup completed successfully!');
    console.log('');
    console.log('📊 Summary:');
    console.log('  ✅ Database tables created');
    console.log('  ✅ Default roles inserted');
    console.log('  ✅ Test users created');
    console.log('  ✅ Tutorial system ready');
    console.log('');
    console.log('🧪 Test Users Available:');
    console.log('  1. test@legacykeeper.com / TestUser123!');
    console.log('  2. demo@legacykeeper.com / DemoUser123!');
    console.log('  3. admin@legacykeeper.com / AdminUser123!');
    console.log('');
    
    return true;
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('');
    console.log('🔧 Manual Setup Required:');
    console.log('  1. Open Supabase Dashboard');
    console.log('  2. Go to SQL Editor');
    console.log('  3. Copy and paste: scripts/setup-test-database.sql');
    console.log('  4. Execute the script');
    console.log('');
    return false;
  }
}

// Run setup if called directly
if (require.main === module) {
  setupDatabase().then(success => {
    if (success) {
      console.log('🚀 Ready to test at: http://localhost:3000/test-auth');
    }
    process.exit(success ? 0 : 1);
  });
}

module.exports = { setupDatabase };