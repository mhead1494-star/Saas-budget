import type { Account, SinkingFund, Subscription, Transaction } from '../types'
import { addDays, daysBetween, todayISO } from './format'

export interface ForecastPoint {
  date: string
  balance: number
  low: number
  high: number
}

export interface ForecastResult {
  points: ForecastPoint[]
  lowBalanceDays: ForecastPoint[]
  avgDailySpend: number
  startingBalance: number
}

export interface ForecastInput {
  accounts: Account[]
  subscriptions: Subscription[]
  sinkingFunds: SinkingFund[]
  transactions: Transaction[]
  paychecks: { amount: number; date: string }[]
  lowBalanceThreshold: number
}

function projectRenewals(sub: Subscription, from: string, to: string): string[] {
  const dates: string[] = []
  let d = sub.nextRenewal
  const stepDays = sub.billingCycle === 'weekly' ? 7 : sub.billingCycle === 'monthly' ? 30 : sub.billingCycle === 'quarterly' ? 91 : 365
  // walk backward if the stored renewal is already past "from"
  while (d > to) {
    d = addDays(d, -stepDays)
  }
  while (d < from) {
    d = addDays(d, stepDays)
  }
  while (d <= to) {
    dates.push(d)
    d = addDays(d, stepDays)
  }
  return dates
}

/**
 * Forward balance projection combining scheduled income, recurring
 * bills/subscriptions, sinking-fund contributions, and historical average
 * discretionary spend. Recomputes from scratch each call so it's always in
 * sync with whatever paychecks/subscriptions/funds currently exist.
 */
export function computeForecast(input: ForecastInput, days: 30 | 60 | 90): ForecastResult {
  const { accounts, subscriptions, sinkingFunds, transactions, paychecks, lowBalanceThreshold } = input
  const today = todayISO()
  const startingBalance = accounts.filter((a) => a.type === 'checking').reduce((s, a) => s + a.balance, 0)

  const sixtyDaysAgo = addDays(today, -60)
  const recentExpenses = transactions.filter((t) => t.amount < 0 && t.category !== 'income' && t.date >= sixtyDaysAgo && t.date <= today)
  const totalRecent = Math.abs(recentExpenses.reduce((s, t) => s + t.amount, 0))
  const avgDailySpend = totalRecent / 60

  const endDate = addDays(today, days)
  const renewalMap = new Map<string, number>()
  subscriptions.forEach((sub) => {
    projectRenewals(sub, today, endDate).forEach((d) => {
      renewalMap.set(d, (renewalMap.get(d) ?? 0) + sub.amount)
    })
  })

  const paycheckMap = new Map<string, number>()
  paychecks
    .filter((p) => p.date >= today && p.date <= endDate)
    .forEach((p) => paycheckMap.set(p.date, (paycheckMap.get(p.date) ?? 0) + p.amount))

  const contributionPerDay = sinkingFunds
    .filter((f) => f.status === 'active')
    .reduce((s, f) => s + f.monthlyContribution, 0) / 30.44

  const points: ForecastPoint[] = []
  let balance = startingBalance
  for (let d = 0; d <= days; d++) {
    const date = addDays(today, d)
    if (d > 0) {
      balance += paycheckMap.get(date) ?? 0
      balance -= renewalMap.get(date) ?? 0
      balance -= avgDailySpend
      balance -= contributionPerDay
    }
    const band = avgDailySpend * 0.6 * Math.sqrt(d + 1)
    points.push({
      date,
      balance: Math.round(balance),
      low: Math.round(balance - band),
      high: Math.round(balance + band),
    })
  }

  const lowBalanceDays = points.filter((p) => p.balance < lowBalanceThreshold && p.date !== today)

  return { points, lowBalanceDays, avgDailySpend, startingBalance }
}

export function daysUntil(date: string): number {
  return daysBetween(todayISO(), date)
}
