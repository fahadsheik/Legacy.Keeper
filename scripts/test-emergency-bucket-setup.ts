/**
 * Test script to verify emergency-documents bucket configuration
 * 
 * This script checks that the bucket is properly configured with:
 * - Correct name: emergency-documents
 * - Public: false
 * - File size limit: 10MB (10485760 bytes)
 * - Allowed MIME types: PDF, JPEG, JPG, PNG
 * 
 * Usage:
 *   npx tsx scripts/test-emergency-bucket-setup.ts
 */

import { createClient } from "@supabase/supabase-js"

async function testBucketSetup() {
  console.log("🔍 Testing emergency-documents bucket configuration...\n")

  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error("❌ Missing environment variables:")
    console.error("   - NEXT_PUBLIC_SUPABASE_URL:", supabaseUrl ? "✓" : "✗")
    console.error("   - SUPABASE_SERVICE_ROLE_KEY:", supabaseServiceKey ? "✓" : "✗")
    process.exit(1)
  }

  console.log("✓ Environment variables found\n")

  // Create Supabase client
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })

  // List all buckets
  console.log("📦 Fetching storage buckets...")
  const { data: buckets, error: listError } = await supabase
    .storage
    .listBuckets()

  if (listError) {
    console.error("❌ Error listing buckets:", listError.message)
    process.exit(1)
  }

  console.log(`✓ Found ${buckets?.length || 0} bucket(s)\n`)

  // Find emergency-documents bucket
  const emergencyBucket = buckets?.find(b => b.id === 'emergency-documents')

  if (!emergencyBucket) {
    console.error("❌ emergency-documents bucket not found!")
    console.log("\nAvailable buckets:")
    buckets?.forEach(b => console.log(`   - ${b.id}`))
    console.log("\n💡 Run the migration or setup endpoint to create the bucket:")
    console.log("   supabase db push")
    console.log("   OR")
    console.log("   curl -X POST http://localhost:3000/api/storage/emergency-documents/setup")
    process.exit(1)
  }

  console.log("✓ emergency-documents bucket found!\n")

  // Verify configuration
  console.log("📋 Bucket Configuration:")
  console.log("─────────────────────────────────────────")
  
  const tests = [
    {
      name: "Bucket Name",
      expected: "emergency-documents",
      actual: emergencyBucket.name,
      requirement: "12.1"
    },
    {
      name: "Public Access",
      expected: false,
      actual: emergencyBucket.public,
      requirement: "12.4"
    },
    {
      name: "File Size Limit",
      expected: 10485760,
      actual: emergencyBucket.file_size_limit,
      requirement: "12.3"
    }
  ]

  let allPassed = true

  tests.forEach(test => {
    const passed = test.actual === test.expected
    const icon = passed ? "✓" : "✗"
    const status = passed ? "PASS" : "FAIL"
    
    console.log(`${icon} ${test.name}:`)
    console.log(`   Expected: ${test.expected}`)
    console.log(`   Actual:   ${test.actual}`)
    console.log(`   Status:   ${status}`)
    console.log(`   Requirement: ${test.requirement}`)
    console.log()

    if (!passed) allPassed = false
  })

  // Check allowed MIME types
  const expectedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ]

  const actualMimeTypes = emergencyBucket.allowed_mime_types || []
  const mimeTypesMatch = 
    expectedMimeTypes.length === actualMimeTypes.length &&
    expectedMimeTypes.every(type => actualMimeTypes.includes(type))

  const mimeIcon = mimeTypesMatch ? "✓" : "✗"
  const mimeStatus = mimeTypesMatch ? "PASS" : "FAIL"

  console.log(`${mimeIcon} Allowed MIME Types:`)
  console.log(`   Expected: ${expectedMimeTypes.join(', ')}`)
  console.log(`   Actual:   ${actualMimeTypes.join(', ')}`)
  console.log(`   Status:   ${mimeStatus}`)
  console.log(`   Requirement: 12.2`)
  console.log()

  if (!mimeTypesMatch) allPassed = false

  // Summary
  console.log("─────────────────────────────────────────")
  if (allPassed) {
    console.log("✅ All tests passed! Bucket is correctly configured.")
    console.log("\n📝 Requirements satisfied:")
    console.log("   ✓ 12.1 - Bucket named 'emergency-documents'")
    console.log("   ✓ 12.2 - Allowed file types: PDF, JPG, JPEG, PNG")
    console.log("   ✓ 12.3 - File size limit: 10MB")
    console.log("   ✓ 12.4 - Private bucket (public=false)")
    process.exit(0)
  } else {
    console.log("❌ Some tests failed. Please check the configuration.")
    console.log("\n💡 To fix, run:")
    console.log("   supabase db push")
    console.log("   OR")
    console.log("   curl -X POST http://localhost:3000/api/storage/emergency-documents/setup")
    process.exit(1)
  }
}

// Run the test
testBucketSetup().catch(error => {
  console.error("❌ Unexpected error:", error)
  process.exit(1)
})
