# Installation Guide - Task 2.1

## Prerequisites

Before setting up the emergency documents storage bucket, ensure you have:

1. **Supabase Project**: An active Supabase project
2. **Environment Variables**: Properly configured Supabase credentials
3. **Node.js**: Version 18 or higher
4. **Supabase CLI** (optional): For running migrations

## Step 1: Install Dependencies

The project requires Supabase client libraries. Install them using npm:

```bash
npm install @supabase/supabase-js @supabase/ssr
```

Or if using pnpm:

```bash
pnpm add @supabase/supabase-js @supabase/ssr
```

Or if using yarn:

```bash
yarn add @supabase/supabase-js @supabase/ssr
```

### Package Versions

Recommended versions:
- `@supabase/supabase-js`: ^2.39.0 or higher
- `@supabase/ssr`: ^0.1.0 or higher

## Step 2: Configure Environment Variables

Create or update your `.env.local` file with Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### Where to Find These Values

1. Go to your Supabase project dashboard
2. Navigate to **Settings** > **API**
3. Copy the following:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY`

⚠️ **Security Warning**: Never commit the service role key to version control!

## Step 3: Set Up Storage Bucket

Choose one of the following methods:

### Option A: Database Migration (Recommended)

If you have Supabase CLI installed:

```bash
# Link to your Supabase project (first time only)
supabase link --project-ref your-project-id

# Apply the migration
supabase db push
```

Or apply the specific migration:

```bash
supabase migration up 20240326000000_create_emergency_documents_bucket
```

### Option B: API Endpoint

Start your development server and call the setup endpoint:

```bash
# Start the server
npm run dev

# In another terminal, call the setup endpoint
curl -X POST http://localhost:3000/api/storage/emergency-documents/setup
```

Expected response:
```json
{
  "success": true,
  "message": "Emergency documents bucket created successfully...",
  "bucket": {
    "name": "emergency-documents",
    "public": false,
    "fileSizeLimit": 10485760,
    "allowedMimeTypes": [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png"
    ]
  }
}
```

### Option C: Manual Setup via Supabase Dashboard

1. Go to **Storage** in your Supabase dashboard
2. Click **New bucket**
3. Configure:
   - **Name**: `emergency-documents`
   - **Public**: Unchecked (private)
   - **File size limit**: `10485760` (10MB)
   - **Allowed MIME types**: 
     - `application/pdf`
     - `image/jpeg`
     - `image/jpg`
     - `image/png`
4. Click **Create bucket**
5. Apply the storage policies from the migration file manually

## Step 4: Verify Installation

Run the test script to verify everything is set up correctly:

```bash
npx tsx scripts/test-emergency-bucket-setup.ts
```

Expected output:
```
🔍 Testing emergency-documents bucket configuration...

✓ Environment variables found

📦 Fetching storage buckets...
✓ Found 1 bucket(s)

✓ emergency-documents bucket found!

📋 Bucket Configuration:
─────────────────────────────────────────
✓ Bucket Name:
   Expected: emergency-documents
   Actual:   emergency-documents
   Status:   PASS
   Requirement: 12.1

✓ Public Access:
   Expected: false
   Actual:   false
   Status:   PASS
   Requirement: 12.4

✓ File Size Limit:
   Expected: 10485760
   Actual:   10485760
   Status:   PASS
   Requirement: 12.3

✓ Allowed MIME Types:
   Expected: application/pdf, image/jpeg, image/jpg, image/png
   Actual:   application/pdf, image/jpeg, image/jpg, image/png
   Status:   PASS
   Requirement: 12.2

─────────────────────────────────────────
✅ All tests passed! Bucket is correctly configured.

📝 Requirements satisfied:
   ✓ 12.1 - Bucket named 'emergency-documents'
   ✓ 12.2 - Allowed file types: PDF, JPG, JPEG, PNG
   ✓ 12.3 - File size limit: 10MB
   ✓ 12.4 - Private bucket (public=false)
```

## Step 5: Verify in Supabase Dashboard

1. Log in to your Supabase dashboard
2. Navigate to **Storage** > **Buckets**
3. You should see `emergency-documents` bucket listed
4. Click on it to verify:
   - Public: No
   - File size limit: 10 MB
   - Allowed MIME types: PDF, JPEG, JPG, PNG

## Troubleshooting

### Error: "Supabase configuration missing"

**Problem**: Environment variables not set

**Solution**:
1. Check `.env.local` file exists
2. Verify all three variables are set
3. Restart your development server

### Error: "Bucket not found"

**Problem**: Bucket hasn't been created yet

**Solution**:
1. Run one of the setup methods (migration, API, or manual)
2. Verify in Supabase dashboard
3. Run test script again

### Error: "Permission denied"

**Problem**: Using wrong API key or policies not applied

**Solution**:
1. Ensure using `SUPABASE_SERVICE_ROLE_KEY` for admin operations
2. Check storage policies are applied (run migration)
3. Verify RLS is enabled on storage.objects

### Error: "Module not found: @supabase/supabase-js"

**Problem**: Dependencies not installed

**Solution**:
```bash
npm install @supabase/supabase-js @supabase/ssr
```

### Test Script Fails

**Problem**: Various configuration issues

**Solution**:
1. Check environment variables
2. Verify bucket exists in dashboard
3. Re-run migration
4. Check Supabase project is active

## Next Steps

After successful installation:

1. ✅ Storage bucket is configured
2. ✅ Security policies are in place
3. ✅ Utilities are available for use

You can now proceed to:
- **Task 2.2**: Implement document upload in submission form
- **Task 2.3**: Create document viewer for admins
- **Task 3.x**: Build API endpoints that use storage

## Quick Reference

### Upload a Document
```typescript
import { createServiceClient } from "@/utils/supabase/server"

const supabase = createServiceClient()
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .upload(`${requestId}/${file.name}`, file)
```

### Generate Download URL
```typescript
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .createSignedUrl(path, 3600) // 1 hour
```

### List Documents
```typescript
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .list(requestId)
```

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the comprehensive documentation in `README_EMERGENCY_STORAGE.md`
3. Consult the task summary in `TASK_2.1_SUMMARY.md`
4. Check Supabase documentation: https://supabase.com/docs/guides/storage

## Files Reference

- **Migration**: `supabase/migrations/20240326000000_create_emergency_documents_bucket.sql`
- **Server Action**: `app/actions/create-emergency-documents-bucket.ts`
- **API Endpoint**: `app/api/storage/emergency-documents/setup/route.ts`
- **Utilities**: `utils/supabase/server.ts`, `utils/supabase/client.ts`
- **Test Script**: `scripts/test-emergency-bucket-setup.ts`
- **Documentation**: `supabase/migrations/README_EMERGENCY_STORAGE.md`
- **Summary**: `.kiro/specs/admin-emergency-requests-system/TASK_2.1_SUMMARY.md`
