import type { Paycheck, PayFrequency } from '../types'
import { addDays } from './format'
import { nextId } from '../data/mockData'

export const FREQUENCY_STEP_DAYS: Record<PayFrequency, number> = {
  weekly: 7,
  biweekly: 14,
  'semi-monthly': 15,
  monthly: 30,
}

/** Generates the next `count` paychecks forward from a start date/frequency. */
export function generateUpcomingPaychecks(
  source: string,
  amount: number,
  frequency: PayFrequency,
  startDate: string,
  count = 8,
): Paycheck[] {
  const paychecks: Paycheck[] = []
  let date = startDate
  for (let i = 0; i < count; i++) {
    paychecks.push({ id: nextId('pay'), source, amount, date, frequency })
    date = addDays(date, FREQUENCY_STEP_DAYS[frequency])
  }
  return paychecks
}
