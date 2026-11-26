"use client"

import { useEffect } from "react"
import { createPortal } from "react-dom"

interface SuccessModalProps {
  message: string
  onClose: () => void
}

export function SuccessModal({ message, onClose }: SuccessModalProps) {
  // Auto-dismiss after 2.5 seconds
  useEffect(() => {
    const timer = setTimeout(onClose, 2500)
    return () => clearTimeout(timer)
  }, [onClose])

  const content = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ backdropFilter: "blur(4px)", backgroundColor: "rgba(0,0,0,0.25)" }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl flex flex-col items-center justify-center gap-5 px-12 py-10 min-w-[280px] max-w-[380px] text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Teal badge checkmark */}
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M36 4C38.5 4 40.5 5.5 42.5 6.5C44.5 7.5 47 7 49 8C51 9 52 11.5 53.5 13C55 14.5 57.5 15.5 58.5 17.5C59.5 19.5 59 22 59.5 24C60 26 62 27.5 62 30C62 32.5 60 34 59.5 36C59 38 59.5 40.5 58.5 42.5C57.5 44.5 55 45.5 53.5 47C52 48.5 51 51 49 52C47 53 44.5 52.5 42.5 53.5C40.5 54.5 38.5 56 36 56C33.5 56 31.5 54.5 29.5 53.5C27.5 52.5 25 53 23 52C21 51 20 48.5 18.5 47C17 45.5 14.5 44.5 13.5 42.5C12.5 40.5 13 38 12.5 36C12 34 10 32.5 10 30C10 27.5 12 26 12.5 24C13 22 12.5 19.5 13.5 17.5C14.5 15.5 17 14.5 18.5 13C20 11.5 21 9 23 8C25 7 27.5 7.5 29.5 6.5C31.5 5.5 33.5 4 36 4Z"
            fill="#3ECFB2"
          />
          <path
            d="M24 30.5L31.5 38L48 23"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <p className="text-[#2d2d2d] font-semibold text-lg leading-snug">{message}</p>
      </div>
    </div>
  )

  if (typeof window === "undefined") return null
  return createPortal(content, document.body)
}
