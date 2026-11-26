"use server"

import { createServiceClient } from "@/utils/supabase/server"

/**
 * Creates and configures the emergency-documents storage bucket in Supabase.
 * 
 * This action sets up:
 * - Bucket name: "emergency-documents"
 * - Public access: false (private bucket)
 * - File size limit: 10MB (10485760 bytes)
 * - Allowed MIME types: PDF, JPEG, JPG, PNG
 * 
 * Requirements: 12.1, 12.2, 12.3, 12.4
 */
export async function createEmergencyDocumentsBucket(): Promise<{ 
  success: boolean
  message?: string
  error?: string 
}> {
  try {
    // Get Supabase service role client for admin operations
    const supabase = createServiceClient()

    // Check if bucket already exists
    const { data: existingBuckets, error: listError } = await supabase
      .storage
      .listBuckets()

    if (listError) {
      console.error("Error listing buckets:", listError)
      return {
        success: false,
        error: `Failed to list existing buckets: ${listError.message}`
      }
    }

    const bucketExists = existingBuckets?.some(bucket => bucket.id === 'emergency-documents')

    if (bucketExists) {
      // Update existing bucket configuration
      const { data: updateData, error: updateError } = await supabase
        .storage
        .updateBucket('emergency-documents', {
          public: false,
          fileSizeLimit: 10485760, // 10MB
          allowedMimeTypes: [
            'application/pdf',
            'image/jpeg',
            'image/jpg',
            'image/png'
          ]
        })

      if (updateError) {
        console.error("Error updating bucket:", updateError)
        return {
          success: false,
          error: `Failed to update bucket configuration: ${updateError.message}`
        }
      }

      return {
        success: true,
        message: "Emergency documents bucket already exists and has been updated with correct configuration."
      }
    }

    // Create new bucket
    const { data: createData, error: createError } = await supabase
      .storage
      .createBucket('emergency-documents', {
        public: false,
        fileSizeLimit: 10485760, // 10MB
        allowedMimeTypes: [
          'application/pdf',
          'image/jpeg',
          'image/jpg',
          'image/png'
        ]
      })

    if (createError) {
      console.error("Error creating bucket:", createError)
      return {
        success: false,
        error: `Failed to create bucket: ${createError.message}`
      }
    }

    return {
      success: true,
      message: "Emergency documents bucket created successfully with the following configuration:\n" +
               "- Bucket name: emergency-documents\n" +
               "- Public access: false (private)\n" +
               "- File size limit: 10MB\n" +
               "- Allowed types: PDF, JPEG, JPG, PNG"
    }

  } catch (error) {
    console.error("Unexpected error creating bucket:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred"
    }
  }
}
