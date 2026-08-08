// Core data models for Clarity.
// Designed so a real backend / bank feed (e.g. Plaid) can replace the mock
// data layer later without changing consuming components.

export type AccountType = 'checking' | 'savings' | 'credit' | 'investment'

export interface Account {
  id: string
  name: string
  type: AccountType
  balance: number
  /** Annual interest rate (APY), relevant for savings accounts. */
  interestRatePct?: number
}

export interface Transaction {
  id: string
  accountId: string
  date: string // ISO date
  amount: number // negative = expense, positive = income
  category: string // Category id
  merchant: string
  isRecurring: boolean
}

export interface Category {
  id: string
  name: string
  monthlyTarget: number
  rollover: boolean
  rolloverBalance: number
  archived: boolean
  icon: string
  color: string
}

export type PayFrequency = 'weekly' | 'biweekly' | 'semi-monthly' | 'monthly'

export interface Paycheck {
  id: string
  source: string
  amount: number
  date: string // ISO date
  frequency: PayFrequency
}

export type SinkingFundStatus = 'active' | 'paused' | 'completed'

export interface SinkingFund {
  id: string
  name: string
  targetAmount: number
  targetDate: string | null
  currentAmount: number
  status: SinkingFundStatus
  monthlyContribution: number
  icon: string
}

export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export interface Subscription {
  id: string
  name: string
  amount: number
  billingCycle: BillingCycle
  nextRenewal: string // ISO date
  category: string
}

export type InsightType =
  | 'spending-increase'
  | 'spending-decrease'
  | 'goal-progress'
  | 'budget-risk'
  | 'subscription'
  | 'health-score'
  | 'positive-cashflow'
  | 'negative-cashflow'

export interface Insight {
  id: string
  type: InsightType
  message: string
  detail: string
  generatedAt: string
  dismissed: boolean
  severity: 'positive' | 'neutral' | 'warning'
}

export type PayStructure = 'salary' | 'paycheck'
export type BudgetMode = 'monthly' | 'paycheck'

export interface UserProfile {
  name: string
  email: string
  payStructure: PayStructure
  incomeAmount: number
  payFrequency: PayFrequency
  nextPayDate: string
  onboardingComplete: boolean
  onboardingStep: number
}

export type ThemeId = 'forest' | 'beige' | 'midnight' | 'rose' | 'slate' | 'sunset'
export type Mode = 'light' | 'dark'
export type CurrencyCode = 'USD' | 'GBP' | 'EUR'

export interface Debt {
  id: string
  name: string
  balance: number
  ratePct: number
  minPayment: number
  /** Day of month (1-31) the minimum payment is due, if known. */
  dueDay?: number
}

export type ChallengeTemplateId = 'no-spend-weekend' | 'no-dining-out-week' | 'savings-sprint' | 'under-budget-month'

export interface Challenge {
  id: string
  templateId: ChallengeTemplateId
  startDate: string // ISO date
  endDate: string // ISO date, inclusive
  /** Only meaningful for 'savings-sprint' — the amount the user is aiming to save over the period. */
  targetAmount?: number
}

export interface CategoryRule {
  id: string
  /** Lowercase substring matched against a transaction's merchant. */
  matchText: string
  categoryId: string
}
