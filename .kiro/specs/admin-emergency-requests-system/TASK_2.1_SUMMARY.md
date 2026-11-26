# Task 2.1 Implementation Summary

## Task Description
Set up Supabase storage bucket configuration for emergency documents with specific requirements:
- Bucket name: `emergency-documents`
- Public access: `false` (private)
- File size limit: `10MB` (10485760 bytes)
- Allowed MIME types: `application/pdf`, `image/jpeg`, `image/jpg`, `image/png`

## Requirements Satisfied
- ✅ **Requirement 12.1**: Bucket named "emergency-documents"
- ✅ **Requirement 12.2**: Allowed file types: PDF, JPG, JPEG, PNG
- ✅ **Requirement 12.3**: File size limit: 10MB
- ✅ **Requirement 12.4**: Private bucket (public=false)

## Files Created

### 1. Database Migration
**File**: `supabase/migrations/20240326000000_create_emergency_documents_bucket.sql`

Creates the storage bucket with proper configuration and security policies:
- Bucket creation with size and MIME type restrictions
- Upload policy (service role only)
- Download policy (admins with emergency permissions)
- Delete policies (service role and authorized admins)

### 2. Server Action
**File**: `app/actions/create-emergency-documents-bucket.ts`

Programmatic bucket setup for development and testing:
- Creates bucket if it doesn't exist
- Updates configuration if bucket already exists
- Returns detailed success/error messages
- Uses service role for admin operations

### 3. API Endpoint
**File**: `app/api/storage/emergency-documents/setup/route.ts`

REST API endpoint for bucket setup:
- `POST /api/storage/emergency-documents/setup` - Creates/updates bucket
- `GET /api/storage/emergency-documents/setup` - Returns configuration info
- Provides JSON responses with bucket details

### 4. Supabase Utilities
**Files**: 
- `utils/supabase/server.ts` - Server-side Supabase client
- `utils/supabase/client.ts` - Client-side Supabase client

Provides standardized Supabase client creation:
- Cookie-based authentication
- Service role client for admin operations
- Proper session handling

### 5. Documentation
**Files**:
- `supabase/migrations/README_EMERGENCY_STORAGE.md` - Comprehensive documentation
- `.kiro/specs/admin-emergency-requests-system/TASK_2.1_SUMMARY.md` - This file

Complete documentation covering:
- Bucket configuration details
- Security policies explanation
- Setup methods (migration, API, action)
- Usage examples
- Validation rules
- Troubleshooting guide

### 6. Test Script
**File**: `scripts/test-emergency-bucket-setup.ts`

Automated verification script:
- Checks environment variables
- Verifies bucket exists
- Validates all configuration settings
- Reports pass/fail for each requirement
- Provides helpful error messages

## Setup Methods

### Method 1: Database Migration (Recommended for Production)
```bash
# Apply all pending migrations
supabase db push

# Or apply specific migration
supabase migration up 20240326000000_create_emergency_documents_bucket
```

### Method 2: API Endpoint (Good for Development)
```bash
# Create/update bucket via API
curl -X POST http://localhost:3000/api/storage/emergency-documents/setup

# Check configuration
curl http://localhost:3000/api/storage/emergency-documents/setup
```

### Method 3: Server Action (Programmatic)
```typescript
import { createEmergencyDocumentsBucket } from "@/app/actions/create-emergency-documents-bucket"

const result = await createEmergencyDocumentsBucket()
if (result.success) {
  console.log(result.message)
} else {
  console.error(result.error)
}
```

## Verification

### Run Test Script
```bash
npx tsx scripts/test-emergency-bucket-setup.ts
```

Expected output:
```
✅ All tests passed! Bucket is correctly configured.

📝 Requirements satisfied:
   ✓ 12.1 - Bucket named 'emergency-documents'
   ✓ 12.2 - Allowed file types: PDF, JPG, JPEG, PNG
   ✓ 12.3 - File size limit: 10MB
   ✓ 12.4 - Private bucket (public=false)
```

### Manual Verification
```sql
-- Check bucket exists and configuration
SELECT * FROM storage.buckets WHERE id = 'emergency-documents';

-- Expected result:
-- id: emergency-documents
-- name: emergency-documents
-- public: false
-- file_size_limit: 10485760
-- allowed_mime_types: {application/pdf, image/jpeg, image/jpg, image/png}
```

## Security Policies

### Upload Policy
- **Who**: Service role only
- **Why**: Ensures all uploads go through API with validation
- **Policy**: `Service role can upload emergency documents`

### Download Policy
- **Who**: Admins with emergency permissions
- **Why**: Only authorized admins can view sensitive documents
- **Policy**: `Admins can download emergency documents`

### Delete Policies
- **Who**: Service role and authorized admins
- **Why**: Allows cleanup and moderation
- **Policies**: 
  - `Service role can delete emergency documents`
  - `Admins can delete emergency documents`

## Storage Structure

Documents are organized by request ID:
```
emergency-documents/
  └── {request_id}/
      ├── {timestamp}-death-certificate.pdf
      ├── {timestamp}-government-id.jpg
      └── {timestamp}-relationship-proof.png
```

## Usage Example

### Upload Document
```typescript
import { createServiceClient } from "@/utils/supabase/server"

const supabase = createServiceClient()

// Upload file
const storagePath = `${requestId}/${Date.now()}-${file.name}`
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .upload(storagePath, file, {
    contentType: file.type,
    upsert: false
  })

if (error) {
  console.error("Upload failed:", error)
} else {
  console.log("Uploaded to:", storagePath)
}
```

### Generate Signed URL
```typescript
// Generate 1-hour signed URL for admin download
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .createSignedUrl(storagePath, 3600)

if (data) {
  console.log("Download URL:", data.signedUrl)
}
```

### Store Metadata
```typescript
const documentMetadata = {
  id: crypto.randomUUID(),
  name: file.name,
  type: file.type,
  size: file.size,
  storage_path: storagePath,
  uploaded_at: new Date().toISOString()
}

await supabase
  .from('emergency_requests')
  .update({
    documents_metadata: [...existingMetadata, documentMetadata],
    documents_provided: existingMetadata.length + 1
  })
  .eq('id', requestId)
```

## Environment Variables Required

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Dependencies Required

The following packages need to be installed:

```bash
npm install @supabase/supabase-js @supabase/ssr
```

Or add to package.json:
```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "@supabase/ssr": "^0.1.0"
  }
}
```

## Next Steps

After completing Task 2.1, the following tasks can proceed:

- **Task 2.2**: Implement document upload functionality in submission form
- **Task 2.3**: Create document download/view functionality for admins
- **Task 3.x**: API endpoints that use document storage
- **Task 4.x**: Frontend integration with document upload

## Testing Checklist

- [ ] Migration runs without errors
- [ ] Bucket appears in Supabase dashboard
- [ ] Bucket configuration matches requirements
- [ ] Test script passes all checks
- [ ] Upload policy prevents unauthorized uploads
- [ ] Download policy allows admin access
- [ ] File size validation works (rejects >10MB)
- [ ] MIME type validation works (rejects invalid types)
- [ ] Signed URLs generate correctly
- [ ] Documents organize by request ID

## Troubleshooting

### Bucket Not Found
1. Check environment variables are set
2. Run migration: `supabase db push`
3. Verify in Supabase dashboard: Storage > Buckets

### Permission Denied on Upload
1. Ensure using service role key, not anon key
2. Check storage policies are applied
3. Verify RLS is enabled on storage.objects

### File Size Limit Not Working
1. Check bucket configuration: `SELECT file_size_limit FROM storage.buckets WHERE id = 'emergency-documents'`
2. Should be 10485760 (10MB)
3. Re-run migration if incorrect

### MIME Type Validation Failing
1. Check allowed types: `SELECT allowed_mime_types FROM storage.buckets WHERE id = 'emergency-documents'`
2. Should include: application/pdf, image/jpeg, image/jpg, image/png
3. Update bucket if incorrect

## References

- **Spec Requirements**: `.kiro/specs/admin-emergency-requests-system/requirements.md` (Requirement 12)
- **Spec Design**: `.kiro/specs/admin-emergency-requests-system/design.md` (Document Storage Security)
- **Migration File**: `supabase/migrations/20240326000000_create_emergency_documents_bucket.sql`
- **Documentation**: `supabase/migrations/README_EMERGENCY_STORAGE.md`
- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [Storage Security](https://supabase.com/docs/guides/storage/security/access-control)

## Task Status

✅ **COMPLETED**

All requirements for Task 2.1 have been implemented:
- Storage bucket created with correct configuration
- Security policies implemented
- Documentation provided
- Test script created
- Multiple setup methods available
