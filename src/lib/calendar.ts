import type { Debt, Paycheck, Subscription } from '../types'
import { addDays } from './format'

export interface CalendarEvent {
  date: string // ISO date
  type: 'bill' | 'debt' | 'paycheck'
  label: string
  amount: number
  icon: string
}

export function stepDaysForCycle(cycle: Subscription['billingCycle']): number {
  return cycle === 'weekly' ? 7 : cycle === 'monthly' ? 30 : cycle === 'quarterly' ? 91 : 365
}

/** The next occurrence of a bill after it's been paid, advanced by one billing cycle. */
export function nextRenewalAfter(date: string, cycle: Subscription['billingCycle']): string {
  return addDays(date, stepDaysForCycle(cycle))
}

/** This month's occurrence of a given due day (1-31, clamped to the month's actual length), relative to `todayIso`. */
export function dueDateThisMonth(dueDay: number, todayIso: string): string {
  const d = new Date(todayIso + 'T00:00:00')
  const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const day = Math.min(Math.max(1, dueDay), daysInMonth)
  return new Date(d.getFullYear(), d.getMonth(), day).toISOString().slice(0, 10)
}

/** Projects subscription renewal dates forward/backward to cover [rangeStart, rangeEnd]. */
function projectRenewals(sub: Subscription, rangeStart: string, rangeEnd: string): string[] {
  const dates: string[] = []
  let d = sub.nextRenewal
  const step = stepDaysForCycle(sub.billingCycle)
  let guard = 0
  while (d > rangeEnd && guard < 500) {
    d = addDays(d, -step)
    guard++
  }
  while (d < rangeStart && guard < 500) {
    d = addDays(d, step)
    guard++
  }
  guard = 0
  while (d <= rangeEnd && guard < 100) {
    if (d >= rangeStart) dates.push(d)
    d = addDays(d, step)
    guard++
  }
  return dates
}

/** Projects a debt's monthly due date forward to cover [rangeStart, rangeEnd]. */
function projectDueDates(debt: Debt, rangeStart: string, rangeEnd: string): string[] {
  if (!debt.dueDay) return []
  const dates: string[] = []
  const start = new Date(rangeStart + 'T00:00:00')
  const end = new Date(rangeEnd + 'T00:00:00')
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1)
  while (cursor <= end) {
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
    const day = Math.min(debt.dueDay, daysInMonth)
    const date = new Date(cursor.getFullYear(), cursor.getMonth(), day).toISOString().slice(0, 10)
    if (date >= rangeStart && date <= rangeEnd) dates.push(date)
    cursor.setMonth(cursor.getMonth() + 1)
  }
  return dates
}

export function buildCalendarEvents(
  subscriptions: Subscription[],
  debts: Debt[],
  paychecks: Paycheck[],
  rangeStart: string,
  rangeEnd: string,
): CalendarEvent[] {
  const events: CalendarEvent[] = []

  subscriptions.forEach((sub) => {
    projectRenewals(sub, rangeStart, rangeEnd).forEach((date) => {
      events.push({ date, type: 'bill', label: sub.name, amount: sub.amount, icon: '🧾' })
    })
  })

  debts.forEach((debt) => {
    projectDueDates(debt, rangeStart, rangeEnd).forEach((date) => {
      events.push({ date, type: 'debt', label: `${debt.name} payment due`, amount: debt.minPayment, icon: '💳' })
    })
  })

  paychecks
    .filter((p) => p.date >= rangeStart && p.date <= rangeEnd)
    .forEach((p) => {
      events.push({ date: p.date, type: 'paycheck', label: p.source, amount: p.amount, icon: '💵' })
    })

  return events.sort((a, b) => (a.date < b.date ? -1 : 1))
}
