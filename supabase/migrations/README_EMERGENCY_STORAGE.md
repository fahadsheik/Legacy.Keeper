# Emergency Documents Storage Bucket

## Overview

This document describes the Supabase storage bucket configuration for the Admin Emergency Requests System.

## Bucket Configuration

**Bucket Name:** `emergency-documents`

**Settings:**
- **Public Access:** `false` (private bucket)
- **File Size Limit:** `10485760` bytes (10MB)
- **Allowed MIME Types:**
  - `application/pdf`
  - `image/jpeg`
  - `image/jpg`
  - `image/png`

## Requirements Mapping

This configuration satisfies the following requirements from the spec:

- **Requirement 12.1:** Bucket named "emergency-documents"
- **Requirement 12.2:** Allowed file types: PDF, JPG, JPEG, PNG
- **Requirement 12.3:** File size limit: 10MB
- **Requirement 12.4:** Private bucket (public=false)

## Storage Structure

Documents are organized using the following folder structure:

```
emergency-documents/
  └── {request_id}/
      ├── {timestamp}-{filename1}.pdf
      ├── {timestamp}-{filename2}.jpg
      └── {timestamp}-{filename3}.png
```

Each emergency request gets its own folder identified by the request UUID. Files are prefixed with a timestamp to prevent naming conflicts.

## Security Policies

### Upload Policy
**Policy Name:** "Service role can upload emergency documents"

Only the service role can upload documents. This ensures all uploads go through the API with proper validation.

```sql
CREATE POLICY "Service role can upload emergency documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'emergency-documents' AND
  auth.role() = 'service_role'
);
```

### Download Policy
**Policy Name:** "Admins can download emergency documents"

Only authenticated admins with emergency access permissions can download documents.

```sql
CREATE POLICY "Admins can download emergency documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'emergency-documents' AND
  EXISTS (
    SELECT 1 FROM public.admin_user_roles aur
    JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
    WHERE aur.user_id = auth.uid() 
    AND aur.status = 'active'
    AND (
      ar.permissions->>'all' = 'true' OR 
      ar.permissions->'emergency' ? 'read'
    )
  )
);
```

### Delete Policies
**Policy Names:** 
- "Service role can delete emergency documents"
- "Admins can delete emergency documents"

Service role and authorized admins can delete documents for cleanup and moderation.

## Setup Methods

### Method 1: Database Migration (Recommended)

Run the migration file:

```bash
# Using Supabase CLI
supabase db push

# Or apply specific migration
supabase migration up 20240326000000_create_emergency_documents_bucket
```

### Method 2: API Endpoint

Call the setup endpoint:

```bash
curl -X POST http://localhost:3000/api/storage/emergency-documents/setup
```

### Method 3: Server Action

Use the server action in your code:

```typescript
import { createEmergencyDocumentsBucket } from "@/app/actions/create-emergency-documents-bucket"

const result = await createEmergencyDocumentsBucket()
console.log(result.message)
```

## Usage Example

### Uploading a Document

```typescript
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Upload file
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .upload(`${requestId}/${Date.now()}-${file.name}`, file, {
    contentType: file.type,
    upsert: false
  })
```

### Generating Signed URL for Download

```typescript
// Generate 1-hour signed URL for admin download
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .createSignedUrl(storagePath, 3600) // 3600 seconds = 1 hour
```

### Storing Metadata in Database

```typescript
// Store document metadata in emergency_requests table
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

## Validation Rules

### File Type Validation

```typescript
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png'
]

function validateFileType(file: File): boolean {
  return ALLOWED_TYPES.includes(file.type)
}
```

### File Size Validation

```typescript
const MAX_FILE_SIZE = 10485760 // 10MB

function validateFileSize(file: File): boolean {
  return file.size <= MAX_FILE_SIZE
}
```

## Monitoring and Maintenance

### Check Bucket Status

```sql
SELECT * FROM storage.buckets WHERE id = 'emergency-documents';
```

### View Storage Policies

```sql
SELECT * FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE '%emergency%';
```

### List All Documents

```typescript
const { data, error } = await supabase
  .storage
  .from('emergency-documents')
  .list()
```

### Get Bucket Size

```sql
SELECT 
  bucket_id,
  COUNT(*) as file_count,
  SUM((metadata->>'size')::bigint) as total_size_bytes,
  pg_size_pretty(SUM((metadata->>'size')::bigint)) as total_size
FROM storage.objects
WHERE bucket_id = 'emergency-documents'
GROUP BY bucket_id;
```

## Troubleshooting

### Bucket Not Found Error

If you get a "Bucket not found" error:

1. Check if the bucket exists:
   ```sql
   SELECT * FROM storage.buckets WHERE id = 'emergency-documents';
   ```

2. Run the migration or setup endpoint to create it

3. Verify environment variables are set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

### Upload Permission Denied

If uploads fail with permission errors:

1. Verify you're using the service role key, not the anon key
2. Check that storage policies are correctly applied
3. Ensure RLS is enabled on storage.objects table

### File Size Limit Exceeded

If uploads fail due to size:

1. Verify file is under 10MB
2. Check bucket configuration:
   ```sql
   SELECT file_size_limit FROM storage.buckets WHERE id = 'emergency-documents';
   ```

## Related Files

- **Migration:** `supabase/migrations/20240326000000_create_emergency_documents_bucket.sql`
- **Server Action:** `app/actions/create-emergency-documents-bucket.ts`
- **API Endpoint:** `app/api/storage/emergency-documents/setup/route.ts`
- **Spec Requirements:** `.kiro/specs/admin-emergency-requests-system/requirements.md` (Requirement 12)
- **Spec Design:** `.kiro/specs/admin-emergency-requests-system/design.md` (Document Storage Security section)

## References

- [Supabase Storage Documentation](https://supabase.com/docs/guides/storage)
- [Storage Security Policies](https://supabase.com/docs/guides/storage/security/access-control)
- [File Upload Best Practices](https://supabase.com/docs/guides/storage/uploads)
