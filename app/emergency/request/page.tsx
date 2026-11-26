import { Suspense } from "react"
import { EmergencyRequestForm } from "@/components/emergency/emergency-request-form"

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Emergency Access Request | Legacy Keeper',
  description: 'Submit an emergency access request to gain access to a deceased or incapacitated account owner\'s information',
}

export default function EmergencyRequestPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Emergency Access Request</h1>
          <p className="mt-2 text-sm text-gray-600">
            Submit a request to access a deceased or incapacitated person's account
          </p>
        </div>
        
        <Suspense fallback={<div className="text-center">Loading form...</div>}>
          <EmergencyRequestForm />
        </Suspense>
      </div>
    </div>
  )
}
