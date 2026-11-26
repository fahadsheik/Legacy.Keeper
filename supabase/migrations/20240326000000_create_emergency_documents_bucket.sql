-- Migration: Create emergency-documents storage bucket
-- This migration sets up the Supabase storage bucket for emergency request documents
-- with appropriate security policies and file restrictions.

-- Create the emergency-documents bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'emergency-documents',
  'emergency-documents',
  false,
  10485760, -- 10MB in bytes
  ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

-- Storage policy: Only service role can upload documents
-- This ensures uploads go through the API with proper validation
CREATE POLICY "Service role can upload emergency documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'emergency-documents' AND
  auth.role() = 'service_role'
);

-- Storage policy: Admins with emergency permissions can download documents
-- This allows admins to view uploaded documents for verification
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

-- Storage policy: Service role can delete documents
-- This allows cleanup of documents when requests are deleted
CREATE POLICY "Service role can delete emergency documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'emergency-documents' AND
  auth.role() = 'service_role'
);

-- Storage policy: Admins with emergency permissions can delete documents
-- This allows admins to remove inappropriate or incorrect documents
CREATE POLICY "Admins can delete emergency documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'emergency-documents' AND
  EXISTS (
    SELECT 1 FROM public.admin_user_roles aur
    JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
    WHERE aur.user_id = auth.uid() 
    AND aur.status = 'active'
    AND (
      ar.permissions->>'all' = 'true' OR 
      ar.permissions->'emergency' ? 'write'
    )
  )
);

-- Add comment for documentation
COMMENT ON TABLE storage.buckets IS 'Storage buckets for file uploads. emergency-documents bucket stores identity verification and supporting documents for emergency access requests.';
