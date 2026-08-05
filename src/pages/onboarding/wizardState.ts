import type { PayFrequency, PayStructure } from '../../types'
import { STARTER_CATEGORIES, type StarterCategory } from '../../data/mockData'
import { todayISO } from '../../lib/format'
import type { ThemeId, Mode } from '../../types'

export interface WizardSinkingFund {
  name: string
  icon: string
  targetAmount: number
  targetDate: string | null
}

export interface WizardSubscription {
  name: string
  amount: number
  billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  category: string
}

export interface WizardState {
  name: string
  payStructure: PayStructure
  incomeAmount: number
  payFrequency: PayFrequency
  nextPayDate: string
  selectedCategories: StarterCategory[]
  sinkingFund: WizardSinkingFund | null
  subscriptions: WizardSubscription[]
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
    selectedCategories: [...STARTER_CATEGORIES],
    sinkingFund: null,
    subscriptions: [],
    themeId: 'forest',
    mode: 'light',
  }
}

export const TOTAL_STEPS = 6
