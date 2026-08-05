import { addDays, daysBetween, todayISO } from './format'

export interface SinkingFundPaceInput {
  targetAmount: number
  currentAmount: number
  targetDate: string | null
  monthlyContribution: number
}

export interface SinkingFundPaceResult {
  remaining: number
  /** Monthly amount required to hit targetDate exactly. Null if no targetDate is set. */
  requiredMonthly: number | null
  monthsLeft: number | null
  /** Months to reach the goal at the current contribution rate (Infinity if contribution is 0). */
  monthsAtCurrentPace: number
  etaAtCurrentPace: string | null
  /** Whether the current contribution is enough to hit targetDate (undefined if no targetDate). */
  onTrack: boolean | undefined
}

/**
 * Shared pace math for sinking funds — used by both the insight engine and
 * the Sinking Funds page so "how much do I need to save" is computed the
 * same way everywhere.
 */
export function calcSinkingFundPace(fund: SinkingFundPaceInput): SinkingFundPaceResult {
  const remaining = Math.max(0, fund.targetAmount - fund.currentAmount)
  const monthsAtCurrentPace = fund.monthlyContribution > 0 ? remaining / fund.monthlyContribution : Infinity
  const etaAtCurrentPace = Number.isFinite(monthsAtCurrentPace)
    ? addDays(todayISO(), Math.round(monthsAtCurrentPace * 30.44))
    : null

  if (!fund.targetDate) {
    return { remaining, requiredMonthly: null, monthsLeft: null, monthsAtCurrentPace, etaAtCurrentPace, onTrack: undefined }
  }

  const daysLeft = Math.max(0, daysBetween(todayISO(), fund.targetDate))
  const monthsLeft = Math.max(daysLeft / 30.44, 0.1)
  const requiredMonthly = remaining / monthsLeft
  const onTrack = fund.monthlyContribution >= requiredMonthly * 0.99

  return { remaining, requiredMonthly, monthsLeft, monthsAtCurrentPace, etaAtCurrentPace, onTrack }
}
