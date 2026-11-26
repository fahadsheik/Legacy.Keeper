/**
 * Returns today's date as YYYY-MM-DD string (for use as `max` on date inputs).
 */
export function today(): string {
  return new Date().toISOString().split("T")[0]
}

/**
 * Returns the max allowed date of birth for an 18-year-old (today minus 18 years).
 */
export function getMaxDobFor18(): string {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 18)
  return d.toISOString().split("T")[0]
}

/**
 * Returns true if the given date string represents someone who is at least 18 years old.
 */
export function isAtLeast18(dob: string): boolean {
  if (!dob) return false
  return dob <= getMaxDobFor18()
}

/**
 * Returns true if the given Date is in the future (after today).
 * Use as: disabled={(date) => isFutureDate(date)} on Calendar components.
 */
export function isFutureDate(date: Date): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date > today
}
