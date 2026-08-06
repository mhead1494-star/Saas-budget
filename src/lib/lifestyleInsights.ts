import type { Category, Transaction } from '../types'
import { monthKey, yearOf } from './selectors'

export interface HabitSpend {
  merchant: string
  categoryId: string
  categoryName: string
  categoryIcon: string
  totalThisYear: number
  totalAllTime: number
  txnCount: number
}

// Necessities aren't "habits" in the sense this feature means — someone
// doesn't choose to spend on rent the way they choose a coffee run.
const EXCLUDED_CATEGORY_NAMES = ['Housing', 'Utilities', 'Unexpected']

/** Per-merchant discretionary spend, ranked by this-year total, highest first. */
export function computeHabitSpend(categories: Category[], transactions: Transaction[], year: number): HabitSpend[] {
  const categoryById = new Map(categories.map((c) => [c.id, c]))
  const groups = new Map<string, { categoryId: string; totalAllTime: number; totalThisYear: number; count: number }>()

  transactions.forEach((t) => {
    if (t.amount >= 0) return
    const cat = categoryById.get(t.category)
    if (!cat || EXCLUDED_CATEGORY_NAMES.includes(cat.name)) return
    const entry = groups.get(t.merchant) ?? { categoryId: cat.id, totalAllTime: 0, totalThisYear: 0, count: 0 }
    entry.totalAllTime += Math.abs(t.amount)
    if (yearOf(t.date) === year) entry.totalThisYear += Math.abs(t.amount)
    entry.count += 1
    groups.set(t.merchant, entry)
  })

  return Array.from(groups.entries())
    .map(([merchant, g]) => {
      const cat = categoryById.get(g.categoryId)!
      return {
        merchant,
        categoryId: g.categoryId,
        categoryName: cat.name,
        categoryIcon: cat.icon,
        totalThisYear: Math.round(g.totalThisYear),
        totalAllTime: Math.round(g.totalAllTime),
        txnCount: g.count,
      }
    })
    .filter((h) => h.totalThisYear > 0)
    .sort((a, b) => b.totalThisYear - a.totalThisYear)
}

interface ReferenceItem {
  singular: string
  plural: string
  amount: number
  icon: string
}

const REFERENCE_ITEMS: ReferenceItem[] = [
  { singular: 'a weekend away', plural: 'weekends away', amount: 300, icon: '🧳' },
  { singular: 'a flight somewhere new', plural: 'flights somewhere new', amount: 250, icon: '✈️' },
  { singular: 'a new pair of headphones', plural: 'pairs of headphones', amount: 150, icon: '🎧' },
  { singular: 'a month of gym membership', plural: 'months of gym membership', amount: 45, icon: '💪' },
  { singular: 'a nice dinner out', plural: 'nice dinners out', amount: 80, icon: '🍽️' },
  { singular: 'a tank of gas', plural: 'tanks of gas', amount: 55, icon: '⛽' },
]

/** Picks the reference purchase that best matches the amount (aiming for a ~2-3x multiple) for a natural-sounding comparison. */
export function habitComparison(amount: number): string | null {
  if (amount < 20) return null
  const candidates = REFERENCE_ITEMS.map((r) => ({ ...r, count: amount / r.amount })).filter((r) => r.count >= 1)
  if (candidates.length === 0) return null
  const best = candidates.sort((a, b) => Math.abs(a.count - 2.5) - Math.abs(b.count - 2.5))[0]
  const count = Math.round(best.count)
  return count <= 1 ? `That's enough for ${best.singular}.` : `That's enough for ${count} ${best.plural}.`
}

/** Number of distinct months a merchant appears in, used to phrase "X/month on average". */
export function monthsActive(transactions: Transaction[], merchant: string): number {
  const months = new Set(transactions.filter((t) => t.merchant === merchant && t.amount < 0).map((t) => monthKey(t.date)))
  return months.size
}
