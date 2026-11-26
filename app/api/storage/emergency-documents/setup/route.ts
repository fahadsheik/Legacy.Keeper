import { NextRequest, NextResponse } from "next/server"
import { createEmergencyDocumentsBucket } from "@/app/actions/create-emergency-documents-bucket"

/**
 * API endpoint to set up the emergency-documents storage bucket.
 * 
 * POST /api/storage/emergency-documents/setup
 * 
 * This endpoint creates and configures the Supabase storage bucket for emergency documents
 * with the following specifications:
 * - Bucket name: emergency-documents
 * - Public: false (private bucket)
 * - File size limit: 10MB (10485760 bytes)
 * - Allowed MIME types: application/pdf, image/jpeg, image/jpg, image/png
 * 
 * Requirements: 12.1, 12.2, 12.3, 12.4
 */
export async function POST(request: NextRequest) {
  try {
    // Call the server action to create/update the bucket
    const result = await createEmergencyDocumentsBucket()

    if (!result.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: result.error 
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      bucket: {
        name: "emergency-documents",
        public: false,
        fileSizeLimit: 10485760,
        allowedMimeTypes: [
          "application/pdf",
          "image/jpeg",
          "image/jpg",
          "image/png"
        ]
      }
    })

  } catch (error) {
    console.error("Error in bucket setup endpoint:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error occurred" 
      },
      { status: 500 }
    )
  }
}

/**
 * GET endpoint to check bucket configuration status
 */
export async function GET(request: NextRequest) {
  return NextResponse.json({
    bucket: "emergency-documents",
    configuration: {
      public: false,
      fileSizeLimit: "10MB (10485760 bytes)",
      allowedMimeTypes: [
        "application/pdf",
        "image/jpeg",
        "image/jpg",
        "image/png"
      ]
    },
    requirements: [
      "12.1 - Bucket named 'emergency-documents'",
      "12.2 - Allowed file types: PDF, JPG, JPEG, PNG",
      "12.3 - File size limit: 10MB",
      "12.4 - Private bucket (public=false)"
    ]
  })
}
