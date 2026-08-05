import type { Account, Category, Transaction } from '../types'

export function monthKey(iso: string, offset = 0): string {
  const d = new Date(iso + 'T00:00:00')
  d.setMonth(d.getMonth() + offset)
  return `${d.getFullYear()}-${d.getMonth()}`
}

export function totalBalance(accounts: Account[]): number {
  return accounts.reduce((s, a) => s + (a.type === 'credit' ? -a.balance : a.balance), 0)
}

export function monthSpend(transactions: Transaction[], key: string, categoryId?: string): number {
  return Math.abs(
    transactions
      .filter((t) => t.amount < 0 && monthKey(t.date) === key && (!categoryId || t.category === categoryId))
      .reduce((s, t) => s + t.amount, 0),
  )
}

export function monthIncome(transactions: Transaction[], key: string): number {
  return transactions.filter((t) => t.amount > 0 && monthKey(t.date) === key).reduce((s, t) => s + t.amount, 0)
}

export interface MonthTrendPoint {
  key: string
  label: string
  income: number
  expenses: number
  net: number
}

export function trailingMonths(transactions: Transaction[], count: number): MonthTrendPoint[] {
  const points: MonthTrendPoint[] = []
  const today = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${d.getMonth()}`
    const income = monthIncome(transactions, key)
    const expenses = monthSpend(transactions, key)
    points.push({
      key,
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      income,
      expenses,
      net: income - expenses,
    })
  }
  return points
}

export interface CategorySpendSlice {
  categoryId: string
  name: string
  icon: string
  color: string
  value: number
}

export function categoryBreakdown(categories: Category[], transactions: Transaction[], key: string): CategorySpendSlice[] {
  return categories
    .filter((c) => !c.archived)
    .map((c) => ({
      categoryId: c.id,
      name: c.name,
      icon: c.icon,
      color: c.color,
      value: monthSpend(transactions, key, c.id),
    }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value)
}

/**
 * Reconstructs balance at the end of each of the last `months` months by
 * walking backward from today's actual balance and un-applying transactions
 * that happened after each cutoff date.
 */
export function balanceTrend(currentBalance: number, transactions: Transaction[], months: number): { label: string; balance: number }[] {
  const today = new Date()
  const todayStr = today.toISOString().slice(0, 10)
  const points: { label: string; balance: number }[] = []
  for (let monthsAgo = months - 1; monthsAgo >= 0; monthsAgo--) {
    const isCurrent = monthsAgo === 0
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() - monthsAgo + 1, 0)
    const cutoff = isCurrent ? todayStr : lastDayOfMonth.toISOString().slice(0, 10)
    const sumAfterCutoff = transactions.filter((t) => t.date > cutoff).reduce((s, t) => s + t.amount, 0)
    points.push({
      label: lastDayOfMonth.toLocaleDateString('en-US', { month: 'short' }),
      // Floored at 0: this is a reconstructed illustrative trend, not real
      // history, so a small real starting balance shouldn't render as an
      // impossible-looking negative balance a few months back.
      balance: Math.max(0, Math.round(currentBalance - sumAfterCutoff)),
    })
  }
  return points
}
