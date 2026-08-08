import type { Account, Category, Subscription, Transaction } from '../types'
import { mulberry32, pick, randRange } from '../lib/random'
import { addDays, todayISO } from '../lib/format'

let idCounter = 0
export function nextId(prefix: string): string {
  idCounter += 1
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`
}

export interface StarterCategory {
  name: string
  monthlyTarget: number
  icon: string
  colorIndex: 1 | 2 | 3 | 4 | 5 | 6
  merchants: string[]
}

export const STARTER_CATEGORIES: StarterCategory[] = [
  { name: 'Housing', monthlyTarget: 1500, icon: '🏠', colorIndex: 1, merchants: ['Rent Payment', 'Mortgage Co.'] },
  { name: 'Food', monthlyTarget: 550, icon: '🛒', colorIndex: 2, merchants: ['Trader Joe\'s', 'Local Grocery', 'Farmers Market'] },
  { name: 'Dining Out', monthlyTarget: 250, icon: '🍽️', colorIndex: 3, merchants: ['Corner Bistro', 'Sushi House', 'Coffee Roasters'] },
  { name: 'Transport', monthlyTarget: 220, icon: '🚗', colorIndex: 4, merchants: ['Shell Gas', 'City Transit', 'Rideshare'] },
  { name: 'Utilities', monthlyTarget: 180, icon: '💡', colorIndex: 5, merchants: ['Power Co.', 'Water Utility', 'Internet Provider'] },
  { name: 'Entertainment', monthlyTarget: 120, icon: '🎬', colorIndex: 6, merchants: ['Cinema', 'Concert Tickets', 'Streaming'] },
  { name: 'Health', monthlyTarget: 150, icon: '💊', colorIndex: 1, merchants: ['Pharmacy', 'Gym Membership', 'Clinic Copay'] },
  { name: 'Personal', monthlyTarget: 160, icon: '✨', colorIndex: 2, merchants: ['Clothing Store', 'Salon', 'Bookstore'] },
]

export const BILL_SUGGESTIONS: Array<Pick<Subscription, 'name' | 'amount' | 'billingCycle' | 'category'>> = [
  { name: 'Rent / Mortgage', amount: 1500, billingCycle: 'monthly', category: 'Housing' },
  { name: 'Electricity', amount: 80, billingCycle: 'monthly', category: 'Utilities' },
  { name: 'Internet', amount: 60, billingCycle: 'monthly', category: 'Utilities' },
  { name: 'Phone Plan', amount: 45, billingCycle: 'monthly', category: 'Utilities' },
  { name: 'Car Insurance', amount: 120, billingCycle: 'monthly', category: 'Transport' },
  { name: 'Netflix', amount: 15.49, billingCycle: 'monthly', category: 'Entertainment' },
  { name: 'Spotify', amount: 11.99, billingCycle: 'monthly', category: 'Entertainment' },
  { name: 'Gym Membership', amount: 44.99, billingCycle: 'monthly', category: 'Health' },
  { name: 'iCloud+', amount: 2.99, billingCycle: 'monthly', category: 'Personal' },
  { name: 'Amazon Prime', amount: 139, billingCycle: 'yearly', category: 'Personal' },
]

export const SINKING_FUND_SUGGESTIONS = [
  { name: 'Emergency Fund', icon: '🛟', targetAmount: 10000 },
  { name: 'Vacation', icon: '✈️', targetAmount: 3000 },
  { name: 'New Car', icon: '🚙', targetAmount: 8000 },
  { name: 'Home Repairs', icon: '🔧', targetAmount: 2500 },
]

export function buildCategories(selected: StarterCategory[]): Category[] {
  return selected.map((c) => ({
    id: nextId('cat'),
    name: c.name,
    monthlyTarget: c.monthlyTarget,
    rollover: false,
    rolloverBalance: 0,
    archived: false,
    icon: c.icon,
    color: `var(--color-chart-${c.colorIndex})`,
  }))
}

export function buildAccounts(startingBalance: number): Account[] {
  return [
    { id: nextId('acct'), name: 'Everyday Checking', type: 'checking', balance: startingBalance },
    { id: nextId('acct'), name: 'High-Yield Savings', type: 'savings', balance: Math.round(startingBalance * 1.8) },
  ]
}

/** Builds accounts from balances the user actually entered during onboarding. */
export function buildAccountsFromBalances(checkingBalance: number, savingsBalance: number): Account[] {
  const accounts: Account[] = [{ id: nextId('acct'), name: 'Everyday Checking', type: 'checking', balance: checkingBalance }]
  if (savingsBalance > 0) {
    accounts.push({ id: nextId('acct'), name: 'Savings', type: 'savings', balance: savingsBalance })
  }
  return accounts
}

/**
 * Generates ~24 months of deterministic, semi-realistic transaction history
 * so a freshly onboarded user lands on a populated dashboard — and has a
 * full prior year to look back on in Reports — instead of an empty one,
 * without needing a real bank feed.
 */
export function generateTransactionHistory(
  accounts: Account[],
  categories: Category[],
  starterMeta: StarterCategory[],
  monthlyIncome: number,
  seed = 42,
  monthsOfHistory = 24,
): Transaction[] {
  const rng = mulberry32(seed)
  const txns: Transaction[] = []
  const checking = accounts[0]
  const today = new Date()

  const todayDay = today.getDate()

  for (let monthsAgo = monthsOfHistory - 1; monthsAgo >= 0; monthsAgo--) {
    const isCurrentMonth = monthsAgo === 0
    const monthDate = new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1)
    const year = monthDate.getFullYear()
    const month = monthDate.getMonth()
    const maxDay = isCurrentMonth ? todayDay : 28

    // Income (twice a month, simplified) — only include pay dates that have
    // actually occurred yet for the current, in-progress month.
    const incomeDay1 = new Date(year, month, 1).toISOString().slice(0, 10)
    if (!isCurrentMonth || todayDay >= 1) {
      txns.push({
        id: nextId('txn'),
        accountId: checking.id,
        date: incomeDay1,
        amount: Math.round(monthlyIncome / 2),
        category: 'income',
        merchant: 'Payroll Deposit',
        isRecurring: true,
      })
    }
    if (!isCurrentMonth || todayDay >= 15) {
      const incomeDay2 = new Date(year, month, 15).toISOString().slice(0, 10)
      txns.push({
        id: nextId('txn'),
        accountId: checking.id,
        date: incomeDay2,
        amount: Math.round(monthlyIncome / 2),
        category: 'income',
        merchant: 'Payroll Deposit',
        isRecurring: true,
      })
    }

    // Expenses per category, with some month-to-month variance
    categories.forEach((cat, i) => {
      const meta = starterMeta[i]
      const variance = randRange(rng, 0.75, 1.25)
      // give the in-progress month a pace bump for a couple categories so
      // the insight engine has something real to detect
      const recentBump = isCurrentMonth && (cat.name === 'Dining Out' || cat.name === 'Entertainment') ? 1.3 : 1
      // pro-rate the target for a partial in-progress month
      const monthFraction = isCurrentMonth ? Math.max(maxDay / 30, 0.08) : 1
      const total = cat.monthlyTarget * variance * recentBump * monthFraction
      const numTxns = Math.max(1, Math.round(randRange(rng, isCurrentMonth ? 1 : 2, isCurrentMonth ? 3 : 5)))
      let remaining = total
      for (let n = 0; n < numTxns; n++) {
        const portion = n === numTxns - 1 ? remaining : total * randRange(rng, 0.15, 0.45)
        remaining -= portion
        const day = Math.min(maxDay, Math.max(1, Math.floor(randRange(rng, 1, maxDay + 1))))
        const date = new Date(year, month, day).toISOString().slice(0, 10)
        txns.push({
          id: nextId('txn'),
          accountId: checking.id,
          date,
          amount: -Math.round(Math.max(2, portion) * 100) / 100,
          category: cat.id,
          merchant: meta ? pick(rng, meta.merchants) : cat.name,
          isRecurring: false,
        })
      }
    })
  }

  return txns.sort((a, b) => (a.date < b.date ? -1 : 1))
}

export function computeStartingBalance(): number {
  return 4200
}

export const TODAY = todayISO()
export const NEXT_WEEK = addDays(TODAY, 7)
