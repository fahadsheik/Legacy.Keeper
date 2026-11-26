"use client"

import { createPortal } from "react-dom"

interface DeleteConfirmModalProps {
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteConfirmModal({ message, onConfirm, onCancel }: DeleteConfirmModalProps) {
  const content = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ backdropFilter: "blur(4px)", backgroundColor: "rgba(0,0,0,0.25)" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl flex flex-col items-center px-10 py-8 min-w-[320px] max-w-[420px] text-center gap-5">
        {/* Red badge trash icon */}
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M36 4C38.5 4 40.5 5.5 42.5 6.5C44.5 7.5 47 7 49 8C51 9 52 11.5 53.5 13C55 14.5 57.5 15.5 58.5 17.5C59.5 19.5 59 22 59.5 24C60 26 62 27.5 62 30C62 32.5 60 34 59.5 36C59 38 59.5 40.5 58.5 42.5C57.5 44.5 55 45.5 53.5 47C52 48.5 51 51 49 52C47 53 44.5 52.5 42.5 53.5C40.5 54.5 38.5 56 36 56C33.5 56 31.5 54.5 29.5 53.5C27.5 52.5 25 53 23 52C21 51 20 48.5 18.5 47C17 45.5 14.5 44.5 13.5 42.5C12.5 40.5 13 38 12.5 36C12 34 10 32.5 10 30C10 27.5 12 26 12.5 24C13 22 12.5 19.5 13.5 17.5C14.5 15.5 17 14.5 18.5 13C20 11.5 21 9 23 8C25 7 27.5 7.5 29.5 6.5C31.5 5.5 33.5 4 36 4Z"
            fill="#EF4444"
          />
          {/* Trash icon */}
          <path
            d="M27 24h18M33 24v-2h6v2M29 24l1.5 16h11L43 24"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M33 28v8M36 28v8M39 28v8"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        <p className="text-[#2d2d2d] font-semibold text-lg leading-snug">{message}</p>

        <div className="flex gap-3 w-full mt-1">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-lg bg-[#1e3a5f] text-white font-medium text-sm hover:bg-[#162d4a] transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )

  if (typeof window === "undefined") return null
  return createPortal(content, document.body)
}
