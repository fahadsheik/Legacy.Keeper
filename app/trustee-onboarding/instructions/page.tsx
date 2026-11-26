"use client"

import { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Shield, CheckCircle2 } from "lucide-react"

const steps = [
  [
    "As a Trustee, you will not have direct access to the user's critical information stored in the app.",
    "You are entrusted with the authority to facilitate access to the user's information for their nominees.",
    "Your responsibility is to ensure that access is granted in accordance with the user's predefined instructions.",
  ],
  [
    "The nominees may or may not be aware of the information stored by the user on this app.",
    "Depending on the situation and need, you have the authority to notify nominees or approve their access to the information, strictly as specified by the user.",
    "Your role is crucial in ensuring that nominees are informed and supported during critical times.",
  ],
  [
    "You do not have the authority to modify or change the level of access defined for the nominees by the user.",
    "Your sole responsibility is to act as a facilitator, enabling nominees to access information as per the user's instructions.",
    "Thank you for taking on this important role and helping ensure that sensitive information is handled responsibly and securely.",
  ],
]

function TrusteeInstructionsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const step = Math.min(Math.max(Number(searchParams.get("step") || 1), 1), steps.length)
  const token = searchParams.get("token") ?? ""
  const tokenParam = token ? `&token=${token}` : ""

  const handleNext = () => {
    if (step < steps.length) {
      router.push(`/trustee-onboarding/instructions?step=${step + 1}${tokenParam}`)
    } else {
      router.push(token ? `/trustee-onboarding/confirm?token=${token}` : "/trustee-onboarding/confirm")
    }
  }

  const handleBack = () => {
    if (step > 1) {
      router.push(`/trustee-onboarding/instructions?step=${step - 1}${tokenParam}`)
    } else {
      router.push(token ? `/trustee-onboarding?token=${token}` : "/trustee-onboarding")
    }
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left panel — same as page 1 */}
      <div
        className="relative md:w-2/5 min-h-[260px] md:min-h-screen flex flex-col"
        style={{ background: "linear-gradient(160deg, #0a2642 60%, #1a4a7a 100%)" }}
      >
        <div className="p-8 flex items-center gap-3 z-10">
          <Shield className="w-7 h-7 text-white" />
          <span className="text-white text-xl font-bold tracking-tight">Legacy Keeper</span>
        </div>

        <div className="flex-1 flex items-center justify-center overflow-hidden relative">
          <div className="absolute inset-0 flex items-center justify-center opacity-20">
            <div
              className="w-72 h-72 rounded-full border-2 border-blue-300"
              style={{
                background: "radial-gradient(circle at 35% 40%, rgba(100,160,255,0.3) 0%, transparent 60%)",
                boxShadow: "inset 0 0 60px rgba(100,160,255,0.2)",
              }}
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center opacity-10">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-blue-200"
                style={{ width: `${(i + 1) * 80}px`, height: `${(i + 1) * 80}px` }}
              />
            ))}
          </div>
          <div className="relative z-10 text-blue-200 opacity-30">
            <svg viewBox="0 0 200 160" className="w-64 h-48" fill="currentColor">
              <ellipse cx="100" cy="155" rx="90" ry="10" opacity="0.3" />
              <circle cx="70" cy="60" r="18" />
              <path d="M50 90 Q70 80 90 90 L95 140 H45 Z" />
              <circle cx="130" cy="55" r="20" />
              <path d="M108 88 Q130 76 152 88 L158 140 H102 Z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 bg-white flex items-center justify-center p-8 md:p-12">
        <div className="w-full max-w-lg">
          {/* Progress bar */}
          <div className="flex items-center gap-2 mb-10">
            {steps.map((_, i) => (
              <div
                key={i}
                className="h-1.5 flex-1 rounded-full transition-all duration-300"
                style={{ background: i + 1 <= step ? "#0a2642" : "#e5e7eb" }}
              />
            ))}
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-8">Onboarding Instructions</h2>

          <ul className="space-y-6 mb-12">
            {steps[step - 1].map((text, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600 text-sm leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>

          <div className="flex justify-end">
            <Button
              onClick={handleNext}
              className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-10 py-2.5 rounded-md font-medium"
            >
              {step === steps.length ? "Continue" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TrusteeInstructions() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <TrusteeInstructionsContent />
    </Suspense>
  )
}
