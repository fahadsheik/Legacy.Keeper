import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string): string {
  const numAmount = typeof amount === "string" ? Number.parseFloat(amount) : amount
  // Use a simple format to avoid hydration mismatches
  return `₹${numAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

export function formatDate(dateString: string | Date): string {
  if (!dateString) return ""

  const date = typeof dateString === "string" ? new Date(dateString) : dateString

  // Check if the date is valid
  if (isNaN(date.getTime())) return ""

  // Use a consistent format that works the same on server and client
  return date.toISOString().split('T')[0].split('-').reverse().join('/')
}
