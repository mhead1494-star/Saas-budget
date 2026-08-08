import type { PayFrequency, PayStructure } from '../../types'
import { STARTER_CATEGORIES, type StarterCategory } from '../../data/mockData'
import { todayISO } from '../../lib/format'
import type { ThemeId, Mode, CurrencyCode } from '../../types'

export interface WizardSinkingFund {
  name: string
  icon: string
  targetAmount: number
  targetDate: string | null
}

export interface WizardBill {
  name: string
  amount: number
  billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  category: string
  /** Day of month (1-31) the bill is due. */
  dueDay: number
  /** Whether this bill has already been paid for the current month. */
  paidThisMonth: boolean
}

export interface WizardState {
  name: string
  payStructure: PayStructure
  incomeAmount: number
  payFrequency: PayFrequency
  nextPayDate: string
  checkingBalance: number
  savingsBalance: number
  currency: CurrencyCode
  selectedCategories: StarterCategory[]
  sinkingFund: WizardSinkingFund | null
  subscriptions: WizardBill[]
  themeId: ThemeId
  mode: Mode
}

export function initialWizardState(): WizardState {
  return {
    name: '',
    payStructure: 'salary',
    incomeAmount: 5500,
    payFrequency: 'monthly',
    nextPayDate: todayISO(),
    checkingBalance: 0,
    savingsBalance: 0,
    currency: 'USD',
    selectedCategories: [...STARTER_CATEGORIES],
    sinkingFund: null,
    subscriptions: [],
    themeId: 'forest',
    mode: 'light',
  }
}

export const TOTAL_STEPS = 7
