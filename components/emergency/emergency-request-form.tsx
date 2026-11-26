"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, X, FileText, AlertCircle, CheckCircle2, User, Mail, Phone, Users } from "lucide-react"

interface FormData {
  requester_name: string
  requester_email: string
  requester_phone: string
  requester_relationship: string
  account_owner_name: string
  account_owner_email: string
  request_type: string
  reason: string
}

interface UploadedFile {
  file: File
  id: string
}

const REQUEST_TYPES = [
  "Death Certificate",
  "Medical Emergency",
  "Legal Authorization",
  "Accident",
  "Other"
]

const RELATIONSHIPS = [
  "Spouse",
  "Child",
  "Parent",
  "Sibling",
  "Legal Representative",
  "Executor",
  "Other"
]

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_FILE_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]

export function EmergencyRequestForm() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [requestId, setRequestId] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<FormData>()

  const requestType = watch("request_type")
  const relationship = watch("requester_relationship")

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `File "${file.name}" exceeds 10MB limit`
    }
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return `File "${file.name}" has invalid type. Only PDF, JPG, and PNG files are allowed`
    }
    return null
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null)
    const files = e.target.files
    if (!files || files.length === 0) return

    const newFiles: UploadedFile[] = []
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const validationError = validateFile(file)
      
      if (validationError) {
        setFileError(validationError)
        return
      }

      newFiles.push({
        file,
        id: `${Date.now()}-${i}`
      })
    }

    setUploadedFiles(prev => [...prev, ...newFiles])
    e.target.value = "" // Reset input
  }

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id))
    setFileError(null)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  const onSubmit = async (data: FormData) => {
    setError(null)
    setFileError(null)

    // Validate at least one document
    if (uploadedFiles.length === 0) {
      setFileError("At least one supporting document is required")
      return
    }

    setLoading(true)

    try {
      // Create FormData
      const formData = new FormData()
      formData.append("requester_name", data.requester_name)
      formData.append("requester_email", data.requester_email)
      formData.append("requester_phone", data.requester_phone || "")
      formData.append("requester_relationship", data.requester_relationship)
      formData.append("account_owner_name", data.account_owner_name)
      formData.append("account_owner_email", data.account_owner_email)
      formData.append("request_type", data.request_type)
      formData.append("reason", data.reason)

      // Append files
      uploadedFiles.forEach((uploadedFile) => {
        formData.append("documents", uploadedFile.file)
      })

      // Submit to API
      const response = await fetch("/api/emergency/submit", {
        method: "POST",
        body: formData
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || result.error || "Failed to submit request")
      }

      setSuccess(true)
      setRequestId(result.requestId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred")
      console.error("Submission error:", err)
    } finally {
      setLoading(false)
    }
  }

  if (success && requestId) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="rounded-full bg-green-100 p-3">
                <CheckCircle2 className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Request Submitted Successfully</h2>
              <p className="text-sm text-gray-600 mt-2">
                Your emergency access request has been received and is being reviewed by our team.
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-700">Request ID</p>
              <p className="text-lg font-mono font-bold text-gray-900 mt-1">{requestId}</p>
              <p className="text-xs text-gray-500 mt-2">
                Please save this ID for your records. You may be contacted for additional information.
              </p>
            </div>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Our team will review your request and contact you within the specified timeframe based on the urgency of your situation.
              </AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Emergency Access Request Form</CardTitle>
        <CardDescription>
          Please provide accurate information and supporting documents. All fields marked with * are required.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Requester Information */}
          <div className="space-y-4">
            <div className="border-b pb-2">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <User className="h-5 w-5" />
                Your Information
              </h3>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requester_name">Full Name *</Label>
              <Input
                id="requester_name"
                {...register("requester_name", { required: "Name is required" })}
                placeholder="Enter your full name"
                className={errors.requester_name ? "border-red-500" : ""}
              />
              {errors.requester_name && (
                <p className="text-sm text-red-600">{errors.requester_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="requester_email">Email Address *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="requester_email"
                  type="email"
                  {...register("requester_email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  })}
                  placeholder="your.email@example.com"
                  className={`pl-10 ${errors.requester_email ? "border-red-500" : ""}`}
                />
              </div>
              {errors.requester_email && (
                <p className="text-sm text-red-600">{errors.requester_email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="requester_phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="requester_phone"
                  type="tel"
                  {...register("requester_phone", {
                    pattern: {
                      value: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
                      message: "Invalid phone number"
                    }
                  })}
                  placeholder="+1 (555) 123-4567"
                  className={`pl-10 ${errors.requester_phone ? "border-red-500" : ""}`}
                />
              </div>
              {errors.requester_phone && (
                <p className="text-sm text-red-600">{errors.requester_phone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="requester_relationship">Relationship to Account Owner *</Label>
              <Select
                value={relationship}
                onValueChange={(value) => setValue("requester_relationship", value, { shouldValidate: true })}
              >
                <SelectTrigger className={errors.requester_relationship ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  {RELATIONSHIPS.map((rel) => (
                    <SelectItem key={rel} value={rel}>
                      {rel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input
                type="hidden"
                {...register("requester_relationship", { required: "Relationship is required" })}
              />
              {errors.requester_relationship && (
                <p className="text-sm text-red-600">{errors.requester_relationship.message}</p>
              )}
            </div>
          </div>

          {/* Account Owner Information */}
          <div className="space-y-4">
            <div className="border-b pb-2">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-5 w-5" />
                Account Owner Information
              </h3>
            </div>

            <div className="space-y-2">
              <Label htmlFor="account_owner_name">Account Owner Full Name *</Label>
              <Input
                id="account_owner_name"
                {...register("account_owner_name", { required: "Account owner name is required" })}
                placeholder="Enter account owner's full name"
                className={errors.account_owner_name ? "border-red-500" : ""}
              />
              {errors.account_owner_name && (
                <p className="text-sm text-red-600">{errors.account_owner_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="account_owner_email">Account Owner Email Address *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="account_owner_email"
                  type="email"
                  {...register("account_owner_email", {
                    required: "Account owner email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  })}
                  placeholder="owner.email@example.com"
                  className={`pl-10 ${errors.account_owner_email ? "border-red-500" : ""}`}
                />
              </div>
              {errors.account_owner_email && (
                <p className="text-sm text-red-600">{errors.account_owner_email.message}</p>
              )}
            </div>
          </div>

          {/* Request Details */}
          <div className="space-y-4">
            <div className="border-b pb-2">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Request Details
              </h3>
            </div>

            <div className="space-y-2">
              <Label htmlFor="request_type">Request Type *</Label>
              <Select
                value={requestType}
                onValueChange={(value) => setValue("request_type", value, { shouldValidate: true })}
              >
                <SelectTrigger className={errors.request_type ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select request type" />
                </SelectTrigger>
                <SelectContent>
                  {REQUEST_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input
                type="hidden"
                {...register("request_type", { required: "Request type is required" })}
              />
              {errors.request_type && (
                <p className="text-sm text-red-600">{errors.request_type.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Request *</Label>
              <Textarea
                id="reason"
                {...register("reason", { required: "Reason is required" })}
                placeholder="Please provide detailed information about why you need emergency access..."
                rows={4}
                className={errors.reason ? "border-red-500" : ""}
              />
              {errors.reason && (
                <p className="text-sm text-red-600">{errors.reason.message}</p>
              )}
            </div>
          </div>

          {/* Document Upload */}
          <div className="space-y-4">
            <div className="border-b pb-2">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Supporting Documents *
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Upload death certificate, ID, relationship proof, or other relevant documents
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="flex flex-col items-center justify-center">
                <Upload className="h-10 w-10 text-gray-400 mb-2" />
                <p className="text-sm font-medium text-gray-700">Drag & drop files here</p>
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PDF, JPG, PNG (Max 10MB per file)
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-3"
                  onClick={() => document.getElementById("file-upload")?.click()}
                >
                  Browse Files
                </Button>
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  multiple
                  onChange={handleFileChange}
                />
              </div>
            </div>

            {fileError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{fileError}</AlertDescription>
              </Alert>
            )}

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">
                  Uploaded Files ({uploadedFiles.length})
                </p>
                <div className="space-y-2">
                  {uploadedFiles.map((uploadedFile) => (
                    <div
                      key={uploadedFile.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="h-5 w-5 text-gray-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {uploadedFile.file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatFileSize(uploadedFile.file.size)}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(uploadedFile.id)}
                        className="flex-shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Emergency Request"}
            </Button>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              By submitting this form, you confirm that all information provided is accurate and truthful. 
              False information may result in legal consequences.
            </AlertDescription>
          </Alert>
        </form>
      </CardContent>
    </Card>
  )
}
