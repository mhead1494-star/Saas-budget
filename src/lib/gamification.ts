import type { Category, Challenge, ChallengeTemplateId, SinkingFund, Transaction } from '../types'
import { addDays, formatCurrency } from './format'

export interface ChallengeTemplate {
  id: ChallengeTemplateId
  title: string
  description: string
  icon: string
  lengthDays: number
  xpReward: number
  needsTargetAmount?: boolean
}

export const CHALLENGE_TEMPLATES: ChallengeTemplate[] = [
  {
    id: 'no-spend-weekend',
    title: 'No-Spend Weekend',
    description: 'Get through Saturday and Sunday with nothing spent on dining out, entertainment, or personal extras.',
    icon: '🏖️',
    lengthDays: 2,
    xpReward: 40,
  },
  {
    id: 'no-dining-out-week',
    title: 'No Dining Out Week',
    description: 'A full week with zero restaurant, takeaway, or coffee-shop spending.',
    icon: '🍽️',
    lengthDays: 7,
    xpReward: 60,
  },
  {
    id: 'savings-sprint',
    title: '30-Day Savings Sprint',
    description: 'Set a savings target and hit it over the next 30 days.',
    icon: '💪',
    lengthDays: 30,
    xpReward: 120,
    needsTargetAmount: true,
  },
  {
    id: 'under-budget-month',
    title: 'Under-Budget Month',
    description: 'Keep total spending under your combined category targets for the rest of this month.',
    icon: '🎯',
    lengthDays: 0, // computed to end-of-month
    xpReward: 100,
  },
]

const DISCRETIONARY_CATEGORY_NAMES = ['Dining Out', 'Entertainment', 'Personal']

function endOfMonth(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  return last.toISOString().slice(0, 10)
}

/** The sensible start/end dates for a template if started today. */
export function defaultChallengeRange(templateId: ChallengeTemplateId, today: string): { startDate: string; endDate: string } {
  if (templateId === 'no-spend-weekend') {
    const dow = new Date(today + 'T00:00:00').getDay() // 0 Sun .. 6 Sat
    const startOffset = dow === 6 ? 0 : dow === 0 ? -1 : 6 - dow
    const startDate = addDays(today, startOffset)
    return { startDate, endDate: addDays(startDate, 1) }
  }
  if (templateId === 'under-budget-month') {
    return { startDate: today, endDate: endOfMonth(today) }
  }
  const template = CHALLENGE_TEMPLATES.find((t) => t.id === templateId)
  const length = template?.lengthDays ?? 7
  return { startDate: today, endDate: addDays(today, length - 1) }
}

export type ChallengeStatus = 'active' | 'success' | 'failed'

export interface ChallengeEvaluation {
  challenge: Challenge
  template: ChallengeTemplate
  status: ChallengeStatus
  progressPct: number
  daysLeft: number
  detail: string
}

function categoryIdsByNames(categories: Category[], names: string[]): string[] {
  return categories.filter((c) => names.includes(c.name)).map((c) => c.id)
}

/**
 * Evaluates a single challenge against transactions as of `today`. Spend-avoidance
 * challenges (no-spend weekend, no dining out) fail as soon as a disqualifying
 * transaction appears, rather than waiting for the period to end, so the UI can
 * show "broken" immediately. Cumulative challenges (savings sprint, budget month)
 * can only be judged once their period has elapsed.
 */
export function evaluateChallenge(challenge: Challenge, categories: Category[], transactions: Transaction[], today: string): ChallengeEvaluation {
  const template = CHALLENGE_TEMPLATES.find((t) => t.id === challenge.templateId)!
  const ended = today > challenge.endDate
  const totalDays = Math.max(1, Math.round((new Date(challenge.endDate).getTime() - new Date(challenge.startDate).getTime()) / 86400000) + 1)
  const elapsedThroughDate = today < challenge.endDate ? today : challenge.endDate
  const elapsedDays = Math.min(totalDays, Math.max(0, Math.round((new Date(elapsedThroughDate + 'T00:00:00').getTime() - new Date(challenge.startDate + 'T00:00:00').getTime()) / 86400000) + 1))
  const daysLeft = Math.max(0, Math.round((new Date(challenge.endDate + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / 86400000))

  if (challenge.templateId === 'no-spend-weekend' || challenge.templateId === 'no-dining-out-week') {
    const watchedNames = challenge.templateId === 'no-spend-weekend' ? DISCRETIONARY_CATEGORY_NAMES : ['Dining Out']
    const watchedIds = categoryIdsByNames(categories, watchedNames)
    const offenders = transactions.filter(
      (t) => t.amount < 0 && watchedIds.includes(t.category) && t.date >= challenge.startDate && t.date <= challenge.endDate,
    )
    if (offenders.length > 0) {
      return {
        challenge,
        template,
        status: 'failed',
        progressPct: (elapsedDays / totalDays) * 100,
        daysLeft,
        detail: `Broken by a ${offenders[0].merchant} purchase on ${offenders[0].date}.`,
      }
    }
    return {
      challenge,
      template,
      status: ended ? 'success' : 'active',
      progressPct: (elapsedDays / totalDays) * 100,
      daysLeft,
      detail: ended ? 'Made it through with nothing spent on the watched categories.' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left — stay clean.`,
    }
  }

  if (challenge.templateId === 'savings-sprint') {
    const target = challenge.targetAmount ?? 0
    const rangeTxns = transactions.filter((t) => t.date >= challenge.startDate && t.date <= challenge.endDate)
    const net = rangeTxns.reduce((s, t) => s + t.amount, 0)
    const progressPct = target > 0 ? Math.min(100, (Math.max(0, net) / target) * 100) : 0
    return {
      challenge,
      template,
      status: ended ? (net >= target ? 'success' : 'failed') : 'active',
      progressPct,
      daysLeft,
      detail: ended
        ? net >= target
          ? `Saved ${formatCurrency(net)} — target met.`
          : `Saved ${formatCurrency(net)} of ${formatCurrency(target)} — fell short.`
        : `${formatCurrency(Math.max(0, net))} saved of ${formatCurrency(target)} so far, ${daysLeft} day${daysLeft === 1 ? '' : 's'} left.`,
    }
  }

  // under-budget-month
  const totalTarget = categories.filter((c) => !c.archived).reduce((s, c) => s + c.monthlyTarget, 0)
  const spentIds = categories.filter((c) => !c.archived).map((c) => c.id)
  const spent = Math.abs(
    transactions
      .filter((t) => t.amount < 0 && spentIds.includes(t.category) && t.date >= challenge.startDate && t.date <= challenge.endDate)
      .reduce((s, t) => s + t.amount, 0),
  )
  const progressPct = totalTarget > 0 ? Math.min(100, (spent / totalTarget) * 100) : 0
  return {
    challenge,
    template,
    status: ended ? (spent <= totalTarget ? 'success' : 'failed') : 'active',
    progressPct,
    daysLeft,
    detail: ended
      ? spent <= totalTarget
        ? `Finished ${formatCurrency(totalTarget - spent)} under budget.`
        : `Went ${formatCurrency(spent - totalTarget)} over budget.`
      : `Spent ${formatCurrency(spent)} of ${formatCurrency(totalTarget)} so far, ${daysLeft} day${daysLeft === 1 ? '' : 's'} left.`,
  }
}

export interface BadgeTemplate {
  id: string
  name: string
  description: string
  icon: string
  check: (ctx: BadgeContext) => boolean
}

export interface BadgeContext {
  evaluations: ChallengeEvaluation[]
  categories: Category[]
  transactions: Transaction[]
  sinkingFunds: SinkingFund[]
  today: string
}

function successCount(ctx: BadgeContext, templateId?: ChallengeTemplateId): number {
  return ctx.evaluations.filter((e) => e.status === 'success' && (!templateId || e.challenge.templateId === templateId)).length
}

export const BADGE_TEMPLATES: BadgeTemplate[] = [
  {
    id: 'first-challenge',
    name: 'First Steps',
    description: 'Complete your first challenge.',
    icon: '🌱',
    check: (ctx) => successCount(ctx) >= 1,
  },
  {
    id: 'challenge-streak',
    name: 'On a Roll',
    description: 'Complete 3 challenges.',
    icon: '🔥',
    check: (ctx) => successCount(ctx) >= 3,
  },
  {
    id: 'weekend-warrior',
    name: 'Weekend Warrior',
    description: 'Complete 3 No-Spend Weekends.',
    icon: '🏖️',
    check: (ctx) => successCount(ctx, 'no-spend-weekend') >= 3,
  },
  {
    id: 'savings-sprinter',
    name: 'Savings Sprinter',
    description: 'Complete a 30-Day Savings Sprint.',
    icon: '💪',
    check: (ctx) => successCount(ctx, 'savings-sprint') >= 1,
  },
  {
    id: 'goal-getter',
    name: 'Goal Getter',
    description: 'Fully fund a sinking fund goal.',
    icon: '🎁',
    check: (ctx) => ctx.sinkingFunds.some((f) => f.targetAmount > 0 && f.currentAmount >= f.targetAmount),
  },
  {
    id: 'budget-master',
    name: 'Budget Master',
    description: 'Stay under your total budget for the current month.',
    icon: '🏆',
    check: (ctx) => {
      const thisKey = `${new Date(ctx.today).getFullYear()}-${new Date(ctx.today).getMonth()}`
      const active = ctx.categories.filter((c) => !c.archived && c.monthlyTarget > 0)
      if (active.length === 0) return false
      const totalTarget = active.reduce((s, c) => s + c.monthlyTarget, 0)
      const ids = active.map((c) => c.id)
      const spent = Math.abs(
        ctx.transactions
          .filter((t) => {
            const d = new Date(t.date + 'T00:00:00')
            return t.amount < 0 && ids.includes(t.category) && `${d.getFullYear()}-${d.getMonth()}` === thisKey
          })
          .reduce((s, t) => s + t.amount, 0),
      )
      const dayOfMonth = new Date(ctx.today).getDate()
      return dayOfMonth >= 25 && spent <= totalTarget
    },
  },
]

export function computeEarnedBadges(ctx: BadgeContext): BadgeTemplate[] {
  return BADGE_TEMPLATES.filter((b) => b.check(ctx))
}

export interface LevelInfo {
  level: number
  xp: number
  xpIntoLevel: number
  xpForNextLevel: number
}

const XP_PER_LEVEL = 100
const XP_PER_BADGE = 50

export function computeLevel(evaluations: ChallengeEvaluation[], earnedBadges: BadgeTemplate[]): LevelInfo {
  const challengeXp = evaluations.filter((e) => e.status === 'success').reduce((s, e) => s + e.template.xpReward, 0)
  const badgeXp = earnedBadges.length * XP_PER_BADGE
  const xp = challengeXp + badgeXp
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  return { level, xp, xpIntoLevel: xp % XP_PER_LEVEL, xpForNextLevel: XP_PER_LEVEL }
}
