"use client"

import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  onCreateMessage: () => void
}

export function EmptyState({ onCreateMessage }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 border rounded-lg bg-gray-50 min-h-[400px]">
      {/* Paper plane illustration */}
      <div className="mb-6">
        <svg viewBox="0 0 200 160" className="w-48 h-36" fill="none">
          {/* Background blob */}
          <ellipse cx="100" cy="130" rx="60" ry="18" fill="#e0e7ef" opacity="0.5"/>
          {/* Person */}
          <circle cx="130" cy="72" r="12" fill="#b0c4d8"/>
          <rect x="120" y="84" width="20" height="28" rx="4" fill="#7ba7c4"/>
          <rect x="118" y="88" width="8" height="20" rx="3" fill="#7ba7c4"/>
          <rect x="134" y="88" width="8" height="20" rx="3" fill="#7ba7c4"/>
          <rect x="122" y="112" width="7" height="16" rx="3" fill="#5a8aaa"/>
          <rect x="131" y="112" width="7" height="16" rx="3" fill="#5a8aaa"/>
          {/* Raised arm */}
          <rect x="138" y="78" width="8" height="22" rx="3" fill="#7ba7c4" transform="rotate(-30 138 78)"/>
          {/* Envelope body */}
          <rect x="50" y="40" width="70" height="52" rx="5" fill="#5b9bd5"/>
          <path d="M50 45 L85 68 L120 45" stroke="#3a7abf" strokeWidth="2" fill="none"/>
          <path d="M50 92 L72 70" stroke="#3a7abf" strokeWidth="1.5"/>
          <path d="M120 92 L98 70" stroke="#3a7abf" strokeWidth="1.5"/>
          {/* Envelope flap */}
          <path d="M50 40 L85 62 L120 40 Z" fill="#4a8ec9"/>
          {/* Paper plane */}
          <path d="M95 30 L140 18 L110 50 Z" fill="#a8d4f5"/>
          <path d="M95 30 L110 50 L105 38 Z" fill="#7bbde8"/>
          <path d="M140 18 L105 38 L115 32 Z" fill="#c5e3f7"/>
        </svg>
      </div>

      <p className="text-gray-500 text-base mb-5">No Messages Found</p>

      <Button
        onClick={onCreateMessage}
        className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-6"
      >
        + Create New Message
      </Button>
    </div>
  )
}
