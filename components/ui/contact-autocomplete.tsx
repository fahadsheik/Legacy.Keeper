"use client"

/**
 * ContactAutocomplete
 *
 * A combobox-style input that:
 * 1. Shows a dropdown of known contacts (from nominees, trustees, debts/loans)
 * 2. Caches newly-typed emails in localStorage so they appear next time
 * 3. When a contact is selected, optionally fills a paired name field
 *
 * Usage:
 *   <ContactAutocomplete
 *     contacts={contacts}           // Contact[] from getUserContacts()
 *     value={email}
 *     onChange={setEmail}
 *     onSelectContact={(c) => setName(c.name)}  // optional — fill paired name
 *     placeholder="Enter email"
 *     cacheKey="debt_loan_emails"   // unique key per form type
 *   />
 */

import { useEffect, useRef, useState } from "react"
import { ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Contact {
  name: string
  email: string
  source?: string
}

interface ContactAutocompleteProps {
  contacts: Contact[]
  value: string
  onChange: (value: string) => void
  onSelectContact?: (contact: Contact) => void
  placeholder?: string
  cacheKey?: string
  className?: string
  required?: boolean
  id?: string
  name?: string
  disabled?: boolean
}

const CACHE_PREFIX = "lk_contact_cache_"
const MAX_CACHE = 30

function loadCache(key: string): Contact[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveToCache(key: string, contact: Contact) {
  if (typeof window === "undefined") return
  try {
    const existing = loadCache(key)
    const deduped = existing.filter(
      (c) => c.email.toLowerCase() !== contact.email.toLowerCase()
    )
    const updated = [contact, ...deduped].slice(0, MAX_CACHE)
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(updated))
  } catch {}
}

export function ContactAutocomplete({
  contacts,
  value,
  onChange,
  onSelectContact,
  placeholder = "Enter email",
  cacheKey = "default",
  className,
  required,
  id,
  name,
  disabled,
}: ContactAutocompleteProps) {
  const [open, setOpen] = useState(false)
  const [cached, setCached] = useState<Contact[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Load cache on mount
  useEffect(() => {
    setCached(loadCache(cacheKey))
  }, [cacheKey])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  // Merge server contacts + cached contacts, dedup by email
  const allContacts: Contact[] = (() => {
    const seen = new Set<string>()
    const merged: Contact[] = []
    for (const c of [...contacts, ...cached]) {
      const key = c.email.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        merged.push(c)
      }
    }
    return merged
  })()

  // Filter by current input
  const query = value.toLowerCase()
  const filtered = allContacts.filter(
    (c) =>
      c.email.toLowerCase().includes(query) ||
      (c.name && c.name.toLowerCase().includes(query))
  )

  const handleSelect = (contact: Contact) => {
    onChange(contact.email)
    onSelectContact?.(contact)
    setOpen(false)
    // Cache the selected contact
    saveToCache(cacheKey, contact)
    setCached(loadCache(cacheKey))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value)
    setOpen(true)
  }

  const handleBlur = () => {
    // Small delay so click on dropdown item registers first
    setTimeout(() => setOpen(false), 150)

    // If user typed a valid-looking email not in contacts, cache it
    const trimmed = value.trim()
    if (trimmed && trimmed.includes("@")) {
      const exists = allContacts.some((c) => c.email.toLowerCase() === trimmed.toLowerCase())
      if (!exists) {
        const newContact: Contact = { name: "", email: trimmed.toLowerCase() }
        saveToCache(cacheKey, newContact)
        setCached(loadCache(cacheKey))
      }
    }
  }

  const sourceLabel: Record<string, string> = {
    nominee: "Nominee",
    trustee: "Trustee",
    debt_loan: "Debt/Loan",
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="email"
          value={value}
          onChange={handleInputChange}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete="off"
          className={cn(
            "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 pr-8 text-sm shadow-sm transition-colors",
            "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            "disabled:cursor-not-allowed disabled:opacity-50"
          )}
        />
        <button
          type="button"
          tabIndex={-1}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          onClick={() => { setOpen((o) => !o); inputRef.current?.focus() }}
          disabled={disabled}
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {open && filtered.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-white shadow-lg max-h-56 overflow-y-auto">
          {filtered.map((contact, i) => (
            <button
              key={contact.email + i}
              type="button"
              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
              onMouseDown={(e) => { e.preventDefault(); handleSelect(contact) }}
            >
              <div className="min-w-0">
                {contact.name && (
                  <p className="font-medium truncate">{contact.name}</p>
                )}
                <p className={cn("truncate", contact.name ? "text-xs text-muted-foreground" : "font-medium")}>
                  {contact.email}
                </p>
              </div>
              {contact.source && (
                <span className="ml-2 shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                  {sourceLabel[contact.source] ?? contact.source}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
