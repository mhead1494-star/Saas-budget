import type { Category, Insight, SinkingFund, Subscription, Transaction } from '../types'
import { daysBetween, todayISO } from './format'

export interface InsightContext {
  categories: Category[]
  transactions: Transaction[]
  sinkingFunds: SinkingFund[]
  subscriptions: Subscription[]
  monthlyIncome: number
}

function monthKey(iso: string, offset = 0): string {
  const d = new Date(iso + 'T00:00:00')
  d.setMonth(d.getMonth() + offset)
  return `${d.getFullYear()}-${d.getMonth()}`
}

function categorySpend(transactions: Transaction[], categoryId: string, key: string): number {
  return Math.abs(
    transactions
      .filter((t) => t.category === categoryId && t.amount < 0 && monthKey(t.date) === key)
      .reduce((s, t) => s + t.amount, 0),
  )
}

/**
 * Rules-based insight engine. Deterministic string ids (not random) so a
 * dismissal persists correctly even though insights are recomputed from
 * scratch on every render — this stays a pure function so a real LLM-backed
 * generator could later be swapped in behind the same InsightContext shape.
 */
export function generateInsights(ctx: InsightContext): Insight[] {
  const { categories, transactions, sinkingFunds, subscriptions, monthlyIncome } = ctx
  const today = todayISO()
  const thisKey = monthKey(today)
  const lastKey = monthKey(today, -1)
  const dayOfMonth = new Date(today + 'T00:00:00').getDate()
  const insights: Insight[] = []

  // 1. Category month-over-month pace comparison
  categories
    .filter((c) => !c.archived)
    .forEach((c) => {
      const thisMonthSoFar = categorySpend(transactions, c.id, thisKey)
      const lastMonthTotal = categorySpend(transactions, c.id, lastKey)
      if (lastMonthTotal < 10) return
      const pace = (thisMonthSoFar / Math.max(dayOfMonth, 1)) * 30
      const change = (pace - lastMonthTotal) / lastMonthTotal
      if (change > 0.15) {
        insights.push({
          id: `spend-up-${c.id}-${thisKey}`,
          type: 'spending-increase',
          message: `You're on pace to spend ${Math.round(change * 100)}% more on ${c.name} than last month.`,
          detail: `Based on ${formatMoney(thisMonthSoFar)} spent in the first ${dayOfMonth} days of this month vs. ${formatMoney(
            lastMonthTotal,
          )} for all of last month, projected at the same daily pace.`,
          generatedAt: today,
          dismissed: false,
          severity: 'warning',
        })
      } else if (change < -0.15) {
        insights.push({
          id: `spend-down-${c.id}-${thisKey}`,
          type: 'spending-decrease',
          message: `Nice — ${c.name} spending is down ${Math.round(Math.abs(change) * 100)}% from last month's pace.`,
          detail: `Based on ${formatMoney(thisMonthSoFar)} spent so far this month vs. ${formatMoney(
            lastMonthTotal,
          )} for all of last month, projected at the same daily pace.`,
          generatedAt: today,
          dismissed: false,
          severity: 'positive',
        })
      }
    })

  // 2. Budget risk: categories on pace to exceed their target this month
  categories
    .filter((c) => !c.archived && c.monthlyTarget > 0)
    .forEach((c) => {
      const spentSoFar = categorySpend(transactions, c.id, thisKey)
      const pace = (spentSoFar / Math.max(dayOfMonth, 1)) * 30
      if (pace > c.monthlyTarget * 1.05 && spentSoFar > c.monthlyTarget * 0.4) {
        insights.push({
          id: `budget-risk-${c.id}-${thisKey}`,
          type: 'budget-risk',
          message: `${c.name} is on track to go ${formatMoney(pace - c.monthlyTarget)} over budget this month.`,
          detail: `You've spent ${formatMoney(spentSoFar)} of your ${formatMoney(c.monthlyTarget)} target by day ${dayOfMonth}.`,
          generatedAt: today,
          dismissed: false,
          severity: 'warning',
        })
      }
    })

  // 3. Sinking fund pacing
  sinkingFunds
    .filter((f) => f.status === 'active' && f.targetDate)
    .forEach((f) => {
      const remaining = f.targetAmount - f.currentAmount
      if (remaining <= 0) return
      const daysLeft = daysBetween(today, f.targetDate as string)
      if (daysLeft <= 0) return
      const monthsLeft = daysLeft / 30.44
      const neededMonthly = remaining / Math.max(monthsLeft, 0.1)
      if (f.monthlyContribution >= neededMonthly * 1.1) {
        const monthsAtCurrentPace = remaining / f.monthlyContribution
        const monthsEarly = Math.round(monthsLeft - monthsAtCurrentPace)
        if (monthsEarly >= 1) {
          insights.push({
            id: `fund-ahead-${f.id}`,
            type: 'goal-progress',
            message: `You're on track to hit your ${f.name} goal about ${monthsEarly} month${monthsEarly === 1 ? '' : 's'} early.`,
            detail: `At ${formatMoney(f.monthlyContribution)}/month you'll reach ${formatMoney(f.targetAmount)} ahead of your target date.`,
            generatedAt: today,
            dismissed: false,
            severity: 'positive',
          })
        }
      } else if (f.monthlyContribution < neededMonthly * 0.9) {
        insights.push({
          id: `fund-behind-${f.id}`,
          type: 'goal-progress',
          message: `${f.name} needs ${formatMoney(neededMonthly)}/month to hit its target date — you're contributing ${formatMoney(
            f.monthlyContribution,
          )}.`,
          detail: `${formatMoney(remaining)} remaining with ${Math.round(monthsLeft)} months left.`,
          generatedAt: today,
          dismissed: false,
          severity: 'warning',
        })
      }
    })

  // 4. Upcoming subscription renewals
  const upcoming = subscriptions.filter((s) => daysBetween(today, s.nextRenewal) <= 7 && daysBetween(today, s.nextRenewal) >= 0)
  if (upcoming.length > 0) {
    insights.push({
      id: `subs-renewing-${thisKey}-${upcoming.length}`,
      type: 'subscription',
      message: `${upcoming.length} subscription${upcoming.length === 1 ? '' : 's'} renew${upcoming.length === 1 ? 's' : ''} in the next 7 days.`,
      detail: upcoming.map((s) => `${s.name} — ${formatMoney(s.amount)} on ${s.nextRenewal}`).join(', '),
      generatedAt: today,
      dismissed: false,
      severity: 'neutral',
    })
  }

  // 5. Overall cash flow this month
  const monthTxns = transactions.filter((t) => monthKey(t.date) === thisKey)
  const net = monthTxns.reduce((s, t) => s + t.amount, 0)
  if (dayOfMonth > 5) {
    insights.push({
      id: `cashflow-${thisKey}`,
      type: net >= 0 ? 'positive-cashflow' : 'negative-cashflow',
      message:
        net >= 0
          ? `You're net positive ${formatMoney(net)} this month so far.`
          : `You're net negative ${formatMoney(Math.abs(net))} this month so far.`,
      detail: `Income of ${formatMoney(monthlyIncome)} against expenses tracked through day ${dayOfMonth}.`,
      generatedAt: today,
      dismissed: false,
      severity: net >= 0 ? 'positive' : 'warning',
    })
  }

  return insights
}

function formatMoney(v: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)
}
