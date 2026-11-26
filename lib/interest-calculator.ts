export type InterestCycle = "weekly" | "monthly" | "yearly"

const MS_PER_DAY = 24 * 60 * 60 * 1000

const CYCLE_DURATION_MS: Record<InterestCycle, number> = {
  weekly: 7 * MS_PER_DAY,
  monthly: 30 * MS_PER_DAY,
  yearly: 365 * MS_PER_DAY,
}

/**
 * Returns the number of complete cycles elapsed between startDate and toDate.
 * Always returns a non-negative integer. If startDate is in the future relative
 * to toDate, returns 0.
 */
export function cyclesElapsed(
  cycle: InterestCycle,
  startDate: Date,
  toDate: Date
): number {
  const duration = toDate.getTime() - startDate.getTime()
  if (duration <= 0) return 0
  return Math.floor(duration / CYCLE_DURATION_MS[cycle])
}

/**
 * Calculates the flat-rate interest amount.
 *
 * Formula: principal × (ratePercent / 100) × cyclesElapsed(cycle, startDate, toDate)
 *
 * Returns 0 if startDate is in the future relative to toDate.
 * Result is always ≥ 0.
 */
export function calculateInterestAmount(
  principal: number,
  ratePercent: number,
  cycle: InterestCycle,
  startDate: Date,
  toDate: Date = new Date()
): number {
  const cycles = cyclesElapsed(cycle, startDate, toDate)
  const amount = principal * (ratePercent / 100) * cycles
  return Math.max(0, amount)
}
