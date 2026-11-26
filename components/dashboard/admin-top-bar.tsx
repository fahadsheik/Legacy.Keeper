"use client"

import Image from "next/image"
import { User, LogOut, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useEffect, useState } from "react"
import { getPocketBase } from "@/lib/pocketbase/client"

export function AdminTopBar() {
  const [displayName, setDisplayName] = useState<string>("Admin")

  useEffect(() => {
    const pb = getPocketBase()
    if (!pb.authStore.isValid || !pb.authStore.model) {
      try {
        const match = document.cookie.match(/(?:^|;\s*)pb_auth=([^;]*)/)
        if (match) {
          const parsed = JSON.parse(decodeURIComponent(match[1]))
          if (parsed?.token && parsed?.record) pb.authStore.save(parsed.token, parsed.record)
        }
      } catch {}
    }
    const model = pb.authStore.model as any
    setDisplayName(model?.name || model?.email?.split("@")[0] || "Admin")
  }, [])

  return (
    <div className="flex h-16 items-center px-4 border-b bg-white gap-3">
      <div className="flex items-center shrink-0">
        <Image src="/logo.png" alt="Logo" width={32} height={32} className="mr-2 h-8 w-8 object-contain" />
        <span className="font-bold text-lg text-gray-800 select-none">Legacy Keeper</span>
      </div>

      <div className="flex-1" />

      {/* Admin badge */}
      <span className="text-xs font-semibold text-white bg-[#0a2642] rounded-full px-3 py-1">
        Super Admin
      </span>

      <div className="h-8 w-px bg-gray-200" />

      {/* User dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex items-center gap-2 px-2 h-12 rounded-xl hover:bg-gray-100">
            <div className="w-10 h-10 rounded-full bg-[#0a2642] flex items-center justify-center shrink-0">
              <span className="text-base font-bold text-white">{displayName.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-sm font-semibold text-gray-800">{displayName}</span>
              <span className="text-xs text-gray-500">Super Admin</span>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48" align="end">
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <button
              type="button"
              className="flex items-center w-full text-left px-2 py-1.5 text-sm"
              onClick={() => {
                try {
                  getPocketBase().authStore.clear()
                  document.cookie = "pb_auth=; path=/; max-age=0"
                } catch {}
                window.location.href = "/admin/login"
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
