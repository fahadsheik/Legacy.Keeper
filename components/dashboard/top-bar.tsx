"use client"
import { useEffect, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { NotificationDropdown } from "./notification-dropdown"
import { TutorialButton } from "@/components/tutorial-button-simple"
import { User, CreditCard, Home, LogOut, ChevronDown, Check } from "lucide-react"
import Image from "next/image"
import { getPocketBase } from "@/lib/pocketbase/client"
import { useRole, type CurrentRole } from "./role-context"

interface TopBarProps {
  onMobileMenuClick?: () => void
}

interface RoleOption {
  role: CurrentRole
  label: string       // e.g. "User", "Nominee For Vishnu S"
  sublabel: string    // e.g. "User", "Nominee"
}

export function TopBar({ onMobileMenuClick = () => {} }: TopBarProps) {
  const [userName, setUserName] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([])
  const { currentRole, setCurrentRole } = useRole()

  const roleName = currentRole?.name
    ? currentRole.name.charAt(0).toUpperCase() + currentRole.name.slice(1)
    : "User"

  // For the avatar/name area: use logged-in user name, or fall back to nominee's own name from role context
  const displayName = userName || currentRole?.user?.name || "User"

  // Pill label: "Nominee For Vishnu S" or just the user's name
  const pillLabel =
    (currentRole?.name === "nominee" || currentRole?.name === "trustee") && currentRole?.relatedUser?.name
      ? currentRole.relatedUser.name
      : displayName

  const pillBadge =
    (currentRole?.name === "nominee" || currentRole?.name === "trustee")
      ? roleName + " For"
      : "User"

  useEffect(() => {
    const pb = getPocketBase()

    // Restore auth from cookie if not already loaded
    if (!pb.authStore.isValid || !pb.authStore.model) {
      try {
        const match = document.cookie.match(/(?:^|;\s*)pb_auth=([^;]*)/)
        if (match) {
          const parsed = JSON.parse(decodeURIComponent(match[1]))
          if (parsed?.token && parsed?.record) {
            pb.authStore.save(parsed.token, parsed.record)
          }
        }
      } catch {}
    }

    const model = pb.authStore.model as any
    const name = model?.name || (model?.email ? model.email.split("@")[0] : null)
    const email = model?.email || null
    setUserName(name)
    setUserEmail(email)

    if (!email) return

    // Build role options: always start with "User"
    const userRole: CurrentRole = { id: "user", name: "user" }
    const options: RoleOption[] = [
      { role: userRole, label: name || "User", sublabel: "User" },
    ]

    // Check cache first (valid for 2 minutes)
    const cacheKey = `role_options_${email}`;
    const cachedData = sessionStorage.getItem(cacheKey);
    const cachedTime = sessionStorage.getItem(`${cacheKey}_time`);
    
    if (cachedData && cachedTime) {
      const age = Date.now() - parseInt(cachedTime);
      if (age < 2 * 60 * 1000) { // 2 minutes cache
        const cached = JSON.parse(cachedData);
        setRoleOptions([...options, ...cached]);
        return;
      }
    }

    // Fetch nominee records where this user is the nominee (by email)
    const fetchRoles = async () => {
      const additionalOptions: RoleOption[] = [];
      
      try {
        const nomineeRecords = await pb
          .collection("nominees")
          .getFullList({ filter: `email = "${email}" && status = "accepted"` })

        for (const rec of nomineeRecords) {
          // Fetch the owner's user record
          let ownerName = rec.user_id
          let ownerEmail: string | null = null
          try {
            const owner = await pb.collection("users").getOne(rec.user_id)
            ownerName = owner.name || owner.email || rec.user_id
            ownerEmail = owner.email || null
          } catch {}

          let accessCategories: string[] = []
          try {
            accessCategories = typeof rec.access_categories === "string"
              ? JSON.parse(rec.access_categories)
              : rec.access_categories || []
          } catch {}

          const role: CurrentRole = {
            id: `nominee-${rec.id}`,
            name: "nominee",
            relatedUser: { id: rec.user_id, name: ownerName, email: ownerEmail },
            accessCategories,
            user: { email, name },
          }
          additionalOptions.push({
            role,
            label: ownerName,
            sublabel: "Nominee",
          })
        }
      } catch {}

      try {
        const trusteeRecords = await pb
          .collection("trustees")
          .getFullList({ filter: `email = "${email}" && status = "accepted"` })

        for (const rec of trusteeRecords) {
          let ownerName = rec.user_id
          try {
            const owner = await pb.collection("users").getOne(rec.user_id)
            ownerName = owner.name || owner.email || rec.user_id
          } catch {}

          const role: CurrentRole = {
            id: `trustee-${rec.id}`,
            name: "trustee",
            relatedUser: { id: rec.user_id, name: ownerName, email: null },
            user: { email, name },
          }
          additionalOptions.push({
            role,
            label: ownerName,
            sublabel: "Trustee",
          })
        }
      } catch {}

      // Cache the additional options
      sessionStorage.setItem(cacheKey, JSON.stringify(additionalOptions));
      sessionStorage.setItem(`${cacheKey}_time`, Date.now().toString());
      
      setRoleOptions([...options, ...additionalOptions])
    }

    fetchRoles()
  }, [])

  return (
    <div className="flex h-16 items-center px-2 sm:px-4 border-b bg-white gap-2 sm:gap-3">
      {/* Mobile Menu Button - Minimum 44x44px touch target */}
      <button
        onClick={onMobileMenuClick}
        className="md:hidden p-2 hover:bg-gray-100 active:bg-gray-200 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center touch-manipulation"
        aria-label="Open navigation menu"
        aria-expanded={false}
        aria-controls="mobile-sidebar"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Logo */}
      <div className="flex items-center shrink-0">
        <Image src="/logo.png" alt="Logo" width={32} height={32} className="mr-1 sm:mr-2 h-6 w-6 sm:h-8 sm:w-8 object-contain" />
        <span className="font-bold text-sm sm:text-lg text-gray-800 select-none hidden sm:inline">Legacy Keeper</span>
      </div>

      <div className="flex-1" />

      {/* Role pill — always visible but responsive, minimum 44x44px touch target */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button 
            className="flex items-center gap-1 sm:gap-2 border border-gray-200 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors text-xs sm:text-sm min-h-[44px] touch-manipulation"
            aria-label={`Current role: ${pillBadge} ${pillLabel}. Click to switch roles.`}
            aria-haspopup="menu"
            aria-expanded="false"
          >
            <span className="text-xs font-semibold text-green-600 bg-green-50 rounded-full px-1.5 sm:px-2 py-0.5 whitespace-nowrap">
              {pillBadge}
            </span>
            <span className="font-medium text-gray-800 hidden sm:inline truncate max-w-[100px] lg:max-w-none">{pillLabel}</span>
            <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {roleOptions.length === 0 ? (
            <DropdownMenuItem disabled>Loading roles...</DropdownMenuItem>
          ) : (
            roleOptions.map((opt, i) => (
              <DropdownMenuItem
                key={i}
                onClick={() => {
                  setCurrentRole(opt.role)
                  // Also update the server-side cookie so server components see the new role
                  document.cookie = `currentRole=${encodeURIComponent(JSON.stringify(opt.role))}; path=/; samesite=lax`
                  // Reload so server components re-render with the new role
                  window.location.reload()
                }}
                className="flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{opt.label}</span>
                  <span className="text-xs text-gray-500">{opt.sublabel}</span>
                </div>
                {currentRole?.id === opt.role.id && (
                  <Check className="h-4 w-4 text-green-600 shrink-0" />
                )}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Divider - Hidden on mobile */}
      <div className="h-8 w-px bg-gray-200 hidden sm:block" />

      {/* Help + Notifications - Ensure 44x44px touch targets */}
      <div className="flex items-center gap-1 sm:gap-2">
        <TutorialButton />
        <NotificationDropdown />
      </div>

      {/* Divider - Hidden on mobile */}
      <div className="h-8 w-px bg-gray-200 hidden sm:block" />

      {/* User Dropdown - Compact on mobile, minimum 44x44px touch target */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            className="flex items-center gap-1 sm:gap-2 px-1 sm:px-2 min-h-[44px] min-w-[44px] rounded-xl hover:bg-gray-100 active:bg-gray-200 touch-manipulation"
            aria-label={`User menu for ${displayName}. Click to open account options.`}
            aria-haspopup="menu"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden shrink-0">
              {displayName ? (
                <span className="text-sm sm:text-base font-bold text-gray-700">{displayName.charAt(0).toUpperCase()}</span>
              ) : (
                <User className="w-4 h-4 sm:w-6 sm:h-6 text-gray-400" />
              )}
            </div>
            <div className="flex-col items-start leading-tight hidden lg:flex">
              <span className="text-sm font-semibold text-gray-800">{displayName}</span>
              <span className="text-xs text-gray-500">{roleName}</span>
            </div>
            <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 ml-1 hidden sm:block" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuItem asChild>
            <a href="/dashboard/profile" className="flex items-center font-semibold text-[#0a2642]">
              <User className="mr-2 h-5 w-5" />
              My Profile
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href="/dashboard/usage-history" className="flex items-center">
              <CreditCard className="mr-2 h-5 w-5" />
              Usage History
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href="/dashboard/account" className="flex items-center">
              <Home className="mr-2 h-5 w-5" />
              Account
            </a>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <button
              type="button"
              className="flex items-center w-full text-left px-2 py-1.5 text-sm"
              onClick={() => {
                try {
                  getPocketBase().authStore.clear()
                  document.cookie = "pb_auth=; path=/; max-age=0"
                  document.cookie = "current_role=; path=/; max-age=0"
                } catch {}
                window.location.href = "/"
              }}
            >
              <LogOut className="mr-2 h-5 w-5" />
              Logout
            </button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
