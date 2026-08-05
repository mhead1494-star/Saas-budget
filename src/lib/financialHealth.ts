import type { Account, Category, Debt, Subscription, Transaction } from '../types'

export interface HealthFactor {
  key: string
  label: string
  weight: number // 0-1, sums to 1 across all factors
  score: number // 0-100, this factor's own score
  contribution: number // score * weight
  description: string
}

export interface HealthScoreResult {
  score: number
  label: string
  factors: HealthFactor[]
}

export interface HealthScoreInput {
  accounts: Account[]
  categories: Category[]
  transactions: Transaction[]
  subscriptions: Subscription[]
  debts: Debt[]
  monthlyIncome: number
}

function currentMonthKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}`
}

function monthKey(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return `${d.getFullYear()}-${d.getMonth()}`
}

function scoreLabel(score: number): string {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 50) return 'Fair'
  return 'Needs Attention'
}

/**
 * Financial Health Score: a 0-100 weighted blend of five factors. Weights
 * are documented here (not buried) so the breakdown UI and this function
 * never drift apart.
 */
export function computeHealthScore(input: HealthScoreInput): HealthScoreResult {
  const { accounts, categories, transactions, subscriptions, debts, monthlyIncome } = input
  const thisMonth = currentMonthKey()
  const monthTxns = transactions.filter((t) => monthKey(t.date) === thisMonth)
  const monthExpenses = Math.abs(monthTxns.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0))
  const income = monthlyIncome || 1

  // 1. Savings rate: 20%+ of income saved = full marks
  const savingsRate = Math.max(0, (income - monthExpenses) / income)
  const savingsRateScore = Math.min(100, (savingsRate / 0.2) * 100)

  // 2. Budget adherence: % of active categories at/under their monthly target
  const activeCategories = categories.filter((c) => !c.archived)
  const withinBudget = activeCategories.filter((c) => {
    const spent = Math.abs(
      monthTxns.filter((t) => t.category === c.id && t.amount < 0).reduce((s, t) => s + t.amount, 0),
    )
    return spent <= c.monthlyTarget || c.monthlyTarget === 0
  })
  const budgetAdherenceScore = activeCategories.length
    ? (withinBudget.length / activeCategories.length) * 100
    : 100

  // 3. Debt-to-income: credit-account balances plus tracked debts.
  // A DTI of 0% scores 100, 40%+ scores 0.
  const debtBalance =
    accounts.filter((a) => a.type === 'credit').reduce((s, a) => s + Math.max(0, a.balance), 0) +
    debts.reduce((s, d) => s + Math.max(0, d.balance), 0)
  const dti = debtBalance / (income * 12) // rough annualized comparison
  const debtScore = Math.max(0, 100 - (dti / 0.4) * 100)

  // 4. Emergency fund coverage: savings-account balance vs. months of expenses.
  // 6 months covered = full marks.
  const savingsBalance = accounts.filter((a) => a.type === 'savings').reduce((s, a) => s + a.balance, 0)
  const avgMonthlyExpense = monthExpenses || income * 0.7
  const monthsCovered = savingsBalance / (avgMonthlyExpense || 1)
  const emergencyScore = Math.min(100, (monthsCovered / 6) * 100)

  // 5. Subscription-to-income ratio: under 5% of income scores full marks.
  const monthlySubCost = subscriptions.reduce((s, sub) => {
    if (sub.billingCycle === 'monthly') return s + sub.amount
    if (sub.billingCycle === 'yearly') return s + sub.amount / 12
    if (sub.billingCycle === 'quarterly') return s + sub.amount / 3
    if (sub.billingCycle === 'weekly') return s + sub.amount * 4.33
    return s
  }, 0)
  const subRatio = monthlySubCost / income
  const subScore = Math.max(0, 100 - (subRatio / 0.05) * 100)

  const factors: HealthFactor[] = [
    {
      key: 'savings-rate',
      label: 'Savings Rate',
      weight: 0.25,
      score: Math.round(savingsRateScore),
      contribution: 0,
      description: `You're saving ${(savingsRate * 100).toFixed(0)}% of income this month. 20%+ is full marks.`,
    },
    {
      key: 'budget-adherence',
      label: 'Budget Adherence',
      weight: 0.25,
      score: Math.round(budgetAdherenceScore),
      contribution: 0,
      description: `${withinBudget.length} of ${activeCategories.length} categories are within their target this month.`,
    },
    {
      key: 'debt-to-income',
      label: 'Debt-to-Income',
      weight: 0.2,
      score: Math.round(debtScore),
      contribution: 0,
      description:
        debtBalance > 0
          ? `Outstanding credit balances and tracked debts relative to annual income.`
          : 'No outstanding debt tracked — great work.',
    },
    {
      key: 'emergency-fund',
      label: 'Emergency Fund Coverage',
      weight: 0.2,
      score: Math.round(emergencyScore),
      contribution: 0,
      description: `${monthsCovered.toFixed(1)} months of expenses saved. 6 months is full marks.`,
    },
    {
      key: 'subscription-ratio',
      label: 'Subscription Load',
      weight: 0.1,
      score: Math.round(subScore),
      contribution: 0,
      description: `Subscriptions are ${(subRatio * 100).toFixed(1)}% of monthly income.`,
    },
  ]

  factors.forEach((f) => {
    f.contribution = Math.round(f.score * f.weight)
  })

  const score = Math.max(0, Math.min(100, Math.round(factors.reduce((s, f) => s + f.score * f.weight, 0))))

  return { score, label: scoreLabel(score), factors }
}
