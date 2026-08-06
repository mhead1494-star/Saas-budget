import type { Category, Debt, SinkingFund, Subscription, Transaction } from '../types'
import { addDays, daysBetween, formatCurrency, formatDate } from './format'
import { incomeInRange, spendInRange } from './selectors'

export interface WeeklyCheckInContext {
  categories: Category[]
  transactions: Transaction[]
  subscriptions: Subscription[]
  debts: Debt[]
  sinkingFunds: SinkingFund[]
  monthlyIncome: number
  today: string
}

export interface WeeklyCheckIn {
  /** Monday of the current calendar week — stable dismissal key for the whole week. */
  weekKey: string
  rangeLabel: string
  netThisWeek: number
  wins: string[]
  risks: string[]
  suggestedAction: string
}

function mondayOf(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  const dow = d.getDay() // 0 Sun .. 6 Sat
  const diffToMonday = dow === 0 ? -6 : 1 - dow
  return addDays(iso, diffToMonday)
}

/** Next occurrence of a debt's monthly due day on/after `from`. */
function nextDueDate(dueDay: number, from: string): string {
  const d = new Date(from + 'T00:00:00')
  const candidate = new Date(d.getFullYear(), d.getMonth(), Math.min(dueDay, 28))
  const candidateIso = candidate.toISOString().slice(0, 10)
  if (candidateIso >= from) return candidateIso
  const next = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(dueDay, 28))
  return next.toISOString().slice(0, 10)
}

/**
 * Deterministic weekly summary: a trailing 7-day window compared against the
 * 7 days before it, plus anything due in the next 7 days. Pure function so
 * the same rules could later be swapped for an LLM-generated version behind
 * this same context shape.
 */
export function generateWeeklyCheckIn(ctx: WeeklyCheckInContext): WeeklyCheckIn {
  const { categories, transactions, subscriptions, debts, sinkingFunds, today } = ctx

  const thisWeekStart = addDays(today, -6)
  const lastWeekStart = addDays(today, -13)
  const lastWeekEnd = addDays(today, -7)

  const spendThisWeek = spendInRange(transactions, thisWeekStart, today)
  const spendLastWeek = spendInRange(transactions, lastWeekStart, lastWeekEnd)
  const incomeThisWeek = incomeInRange(transactions, thisWeekStart, today)
  const netThisWeek = incomeThisWeek - spendThisWeek

  const wins: string[] = []
  const risks: string[] = []

  if (netThisWeek >= 0) {
    wins.push(`You came out ahead by ${formatCurrency(netThisWeek)} this week.`)
  } else {
    risks.push(`You spent ${formatCurrency(Math.abs(netThisWeek))} more than you brought in this week.`)
  }

  if (spendLastWeek > 10) {
    const change = (spendThisWeek - spendLastWeek) / spendLastWeek
    if (change <= -0.1) {
      wins.push(`Overall spending is down ${Math.round(Math.abs(change) * 100)}% from last week.`)
    } else if (change >= 0.25) {
      risks.push(`Overall spending is up ${Math.round(change * 100)}% from last week.`)
    }
  }

  const activeCategories = categories.filter((c) => !c.archived && c.monthlyTarget > 0)
  const categoryPace = activeCategories
    .map((c) => {
      const weeklyTarget = c.monthlyTarget / 4.33
      const spent = spendInRange(transactions, thisWeekStart, today, c.id)
      return { category: c, weeklyTarget, spent, overBy: spent - weeklyTarget }
    })
    .sort((a, b) => b.overBy - a.overBy)

  const worstOffender = categoryPace[0]
  if (worstOffender && worstOffender.overBy > 0 && worstOffender.spent > worstOffender.weeklyTarget * 1.15) {
    risks.push(`${worstOffender.category.name} is already ${formatCurrency(worstOffender.overBy)} over its weekly pace.`)
  }

  const bestImprovement = [...categoryPace].filter((c) => c.spent === 0 && c.weeklyTarget > 5).sort((a, b) => b.weeklyTarget - a.weeklyTarget)[0]
  if (bestImprovement) {
    wins.push(`No spending in ${bestImprovement.category.name} this week.`)
  }

  const upcomingSubs = subscriptions.filter((s) => {
    const d = daysBetween(today, s.nextRenewal)
    return d >= 0 && d <= 7
  })
  const upcomingDebts = debts
    .filter((d) => d.dueDay)
    .map((d) => ({ debt: d, dueDate: nextDueDate(d.dueDay!, today) }))
    .filter(({ dueDate }) => daysBetween(today, dueDate) <= 7)

  upcomingSubs.forEach((s) => risks.push(`${s.name} renews on ${formatDate(s.nextRenewal)} for ${formatCurrency(s.amount)}.`))
  upcomingDebts.forEach(({ debt, dueDate }) =>
    risks.push(`${debt.name} minimum payment of ${formatCurrency(debt.minPayment)} is due ${formatDate(dueDate)}.`),
  )

  let suggestedAction: string
  if (worstOffender && worstOffender.overBy > 0 && worstOffender.spent > worstOffender.weeklyTarget * 1.15) {
    suggestedAction = `Ease off ${worstOffender.category.name} for the rest of the week to get back on pace.`
  } else if (upcomingSubs.length > 0 || upcomingDebts.length > 0) {
    suggestedAction = `Make sure funds are set aside for what's due in the next 7 days.`
  } else if (netThisWeek < 0) {
    suggestedAction = `Review discretionary spending — you're running a deficit this week.`
  } else {
    const activeFund = sinkingFunds.find((f) => f.status === 'active')
    suggestedAction = activeFund
      ? `Consider putting some of this week's surplus toward ${activeFund.name}.`
      : `Keep it up — this week is on track.`
  }

  if (wins.length === 0) wins.push(`Tracked ${formatCurrency(spendThisWeek)} in spending this week — every week logged builds a clearer picture.`)
  if (risks.length === 0) risks.push(`Nothing concerning on the radar this week.`)

  return {
    weekKey: mondayOf(today),
    rangeLabel: `${formatDate(thisWeekStart)} – ${formatDate(today)}`,
    netThisWeek,
    wins: wins.slice(0, 3),
    risks: risks.slice(0, 3),
    suggestedAction,
  }
}
