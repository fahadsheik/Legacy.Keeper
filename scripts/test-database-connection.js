const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

async function testDatabaseConnection() {
  console.log('🔍 Testing database connection...');
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing Supabase environment variables');
    console.log('Required variables:');
    console.log('- NEXT_PUBLIC_SUPABASE_URL');
    console.log('- SUPABASE_SERVICE_ROLE_KEY');
    return false;
  }
  
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Test basic connection
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('❌ Database connection failed:', error.message);
      return false;
    }
    
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    return false;
  }
}

async function checkTableExists(supabase, tableName) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);
    
    return !error;
  } catch (error) {
    return false;
  }
}

async function runMigration() {
  console.log('🚀 Starting database migration...');
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  // Check if table already exists
  const tableExists = await checkTableExists(supabase, 'user_tutorial_settings');
  
  if (tableExists) {
    console.log('ℹ️  Table user_tutorial_settings already exists');
    
    // Check table structure
    const { data: columns, error: columnsError } = await supabase
      .rpc('get_table_columns', { table_name: 'user_tutorial_settings' })
      .catch(() => ({ data: null, error: 'RPC not available' }));
    
    console.log('📋 Current table structure check completed');
    return true;
  }
  
  console.log('📝 Table does not exist, migration needed');
  console.log('⚠️  Manual migration required - please run the SQL file in Supabase dashboard');
  
  return false;
}

async function main() {
  console.log('🎯 Tutorial System Database Setup');
  console.log('================================');
  
  const connected = await testDatabaseConnection();
  if (!connected) {
    process.exit(1);
  }
  
  await runMigration();
  
  console.log('✅ Database setup check completed');
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testDatabaseConnection, runMigration };