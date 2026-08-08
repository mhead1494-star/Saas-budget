import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Account,
  BudgetMode,
  Category,
  CategoryRule,
  Challenge,
  ChallengeTemplateId,
  CurrencyCode,
  Debt,
  Mode,
  Paycheck,
  SinkingFund,
  Subscription,
  Transaction,
  ThemeId,
  UserProfile,
} from '../types'
import { applyCategoryRules } from '../lib/categoryRules'
import { dueDateThisMonth, nextRenewalAfter } from '../lib/calendar'
import {
  STARTER_CATEGORIES,
  buildAccountsFromBalances,
  buildCategories,
  generateTransactionHistory,
  nextId,
  type StarterCategory,
} from '../data/mockData'
import { generateUpcomingPaychecks } from '../lib/paychecks'
import { DEFAULT_THEME_ID } from '../theme/themes'
import { todayISO } from '../lib/format'

export interface FinishOnboardingPayload {
  name: string
  payStructure: 'salary' | 'paycheck'
  incomeAmount: number
  payFrequency: Paycheck['frequency']
  nextPayDate: string
  checkingBalance: number
  savingsBalance: number
  currency: CurrencyCode
  selectedCategories: StarterCategory[]
  sinkingFund: { name: string; icon: string; targetAmount: number; targetDate: string | null } | null
  subscriptions: Array<{
    name: string
    amount: number
    billingCycle: Subscription['billingCycle']
    category: string
    dueDay: number
    paidThisMonth: boolean
  }>
  themeId: ThemeId
  mode: Mode
}

interface ClarityState {
  profile: UserProfile
  accounts: Account[]
  transactions: Transaction[]
  categories: Category[]
  paychecks: Paycheck[]
  sinkingFunds: SinkingFund[]
  subscriptions: Subscription[]
  debts: Debt[]
  challenges: Challenge[]
  categoryRules: CategoryRule[]
  dismissedCheckInWeeks: string[]
  dismissedInsightIds: string[]
  budgetMode: BudgetMode
  themeId: ThemeId
  mode: Mode
  currency: CurrencyCode
  lowBalanceThreshold: number
  tutorialSeen: boolean
  showTutorial: boolean
  dismissedForecastWarnings: string[]
  notifyRenewals: boolean
  notifyLowBalance: boolean

  setNotifyRenewals: (value: boolean) => void
  setNotifyLowBalance: (value: boolean) => void
  setOnboardingStep: (step: number) => void
  finishOnboarding: (payload: FinishOnboardingPayload) => void
  setBudgetMode: (mode: BudgetMode) => void
  setTheme: (themeId: ThemeId) => void
  setMode: (mode: Mode) => void
  setCurrency: (currency: CurrencyCode) => void
  setLowBalanceThreshold: (value: number) => void

  addTransaction: (t: Omit<Transaction, 'id'>) => void
  addExtraIncome: (description: string, amount: number, date: string) => void
  addUnexpectedBill: (description: string, amount: number, date: string) => void
  importTransactions: (rows: { date: string; merchant: string; amount: number; accountId: string }[]) => number
  addCategory: (c: Omit<Category, 'id' | 'archived' | 'rolloverBalance'>) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  archiveCategory: (id: string) => void

  addCategoryRule: (matchText: string, categoryId: string) => void
  removeCategoryRule: (id: string) => void

  addAccount: (a: Omit<Account, 'id'>) => void
  updateAccount: (id: string, patch: Partial<Account>) => void
  removeAccount: (id: string) => void

  addDebt: (d: Omit<Debt, 'id'>) => void
  updateDebt: (id: string, patch: Partial<Debt>) => void
  removeDebt: (id: string) => void

  startChallenge: (templateId: ChallengeTemplateId, dates: { startDate: string; endDate: string }, targetAmount?: number) => void
  abandonChallenge: (id: string) => void
  dismissCheckInWeek: (weekKey: string) => void

  addSinkingFund: (f: Omit<SinkingFund, 'id' | 'status' | 'currentAmount'> & { currentAmount?: number }) => void
  updateSinkingFund: (id: string, patch: Partial<SinkingFund>) => void
  contributeSinkingFund: (id: string, amount: number) => void
  setSinkingFundStatus: (id: string, status: SinkingFund['status']) => void

  addSubscription: (s: Omit<Subscription, 'id'>) => void
  updateSubscription: (id: string, patch: Partial<Subscription>) => void
  removeSubscription: (id: string) => void
  payBillNow: (id: string) => void

  addPaycheck: (p: Omit<Paycheck, 'id'>) => void
  removePaycheck: (id: string) => void

  dismissInsight: (id: string) => void
  dismissForecastWarning: (date: string) => void

  startTutorial: () => void
  endTutorial: () => void

  resetAllData: () => void
}

function emptyProfile(): UserProfile {
  return {
    name: '',
    email: '',
    payStructure: 'salary',
    incomeAmount: 0,
    payFrequency: 'monthly',
    nextPayDate: todayISO(),
    onboardingComplete: false,
    onboardingStep: 0,
  }
}

export const useStore = create<ClarityState>()(
  persist(
    (set) => ({
      profile: emptyProfile(),
      accounts: [],
      transactions: [],
      categories: [],
      paychecks: [],
      sinkingFunds: [],
      subscriptions: [],
      debts: [],
      challenges: [],
      categoryRules: [],
      dismissedCheckInWeeks: [],
      dismissedInsightIds: [],
      budgetMode: 'monthly',
      themeId: DEFAULT_THEME_ID,
      mode: 'light',
      currency: 'USD',
      lowBalanceThreshold: 500,
      tutorialSeen: false,
      showTutorial: false,
      dismissedForecastWarnings: [],
      notifyRenewals: true,
      notifyLowBalance: true,

      setNotifyRenewals: (value) => set({ notifyRenewals: value }),
      setNotifyLowBalance: (value) => set({ notifyLowBalance: value }),
      setOnboardingStep: (step) =>
        set((s) => ({ profile: { ...s.profile, onboardingStep: step } })),

      finishOnboarding: (payload) => {
        const monthlyIncome =
          payload.payStructure === 'salary'
            ? payload.incomeAmount
            : payload.incomeAmount *
              ({ weekly: 4.33, biweekly: 2.17, 'semi-monthly': 2, monthly: 1 }[payload.payFrequency] ?? 1)

        const categories = buildCategories(
          payload.selectedCategories.length ? payload.selectedCategories : STARTER_CATEGORIES,
        )
        const accounts = buildAccountsFromBalances(payload.checkingBalance, payload.savingsBalance)
        const transactions = generateTransactionHistory(
          accounts,
          categories,
          payload.selectedCategories.length ? payload.selectedCategories : STARTER_CATEGORIES,
          monthlyIncome,
        )
        const paychecks = generateUpcomingPaychecks(
          payload.name ? `${payload.name}'s Income` : 'Income',
          payload.payStructure === 'salary' ? payload.incomeAmount : payload.incomeAmount,
          payload.payStructure === 'salary' ? 'monthly' : payload.payFrequency,
          payload.nextPayDate,
        )

        const sinkingFunds: SinkingFund[] = payload.sinkingFund
          ? [
              {
                id: nextId('fund'),
                name: payload.sinkingFund.name,
                icon: payload.sinkingFund.icon,
                targetAmount: payload.sinkingFund.targetAmount,
                targetDate: payload.sinkingFund.targetDate,
                currentAmount: 0,
                status: 'active',
                monthlyContribution: payload.sinkingFund.targetDate
                  ? Math.max(
                      25,
                      Math.round(
                        payload.sinkingFund.targetAmount /
                          Math.max(
                            1,
                            (new Date(payload.sinkingFund.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30.44),
                          ),
                      ),
                    )
                  : Math.round(payload.sinkingFund.targetAmount / 12),
              },
            ]
          : []

        const categoryIdByName = new Map(categories.map((c) => [c.name, c.id]))
        const today = todayISO()
        const billTransactions: Transaction[] = []
        const subscriptions: Subscription[] = payload.subscriptions
          .filter((s) => s.name.trim())
          .map((s) => {
            const categoryId = categoryIdByName.get(s.category) ?? categories[0]?.id ?? ''
            const thisMonthDue = dueDateThisMonth(s.dueDay, today)
            let nextRenewal: string
            if (s.paidThisMonth) {
              billTransactions.push({
                id: nextId('txn'),
                accountId: accounts[0]?.id ?? '',
                date: thisMonthDue,
                amount: -Math.abs(s.amount),
                category: categoryId,
                merchant: s.name.trim(),
                isRecurring: true,
              })
              nextRenewal = nextRenewalAfter(thisMonthDue, s.billingCycle)
            } else {
              nextRenewal = thisMonthDue
            }
            return {
              id: nextId('sub'),
              name: s.name.trim(),
              amount: s.amount,
              billingCycle: s.billingCycle,
              nextRenewal,
              category: categoryId,
            }
          })

        set({
          profile: {
            name: payload.name,
            email: '',
            payStructure: payload.payStructure,
            incomeAmount: payload.incomeAmount,
            payFrequency: payload.payFrequency,
            nextPayDate: payload.nextPayDate,
            onboardingComplete: true,
            onboardingStep: 7,
          },
          accounts,
          transactions: [...transactions, ...billTransactions],
          categories,
          paychecks,
          sinkingFunds,
          subscriptions,
          budgetMode: payload.payStructure === 'paycheck' ? 'paycheck' : 'monthly',
          themeId: payload.themeId,
          mode: payload.mode,
          currency: payload.currency,
          showTutorial: true,
          tutorialSeen: false,
        })
      },

      setBudgetMode: (mode) => set({ budgetMode: mode }),
      setTheme: (themeId) => set({ themeId }),
      setMode: (mode) => set({ mode }),
      setCurrency: (currency) => set({ currency }),
      setLowBalanceThreshold: (value) => set({ lowBalanceThreshold: value }),

      addTransaction: (t) => set((s) => ({ transactions: [...s.transactions, { ...t, id: nextId('txn') }] })),

      addExtraIncome: (description, amount, date) =>
        set((s) => {
          const accountId = s.accounts.find((a) => a.type === 'checking')?.id ?? s.accounts[0]?.id ?? ''
          return {
            transactions: [
              ...s.transactions,
              { id: nextId('txn'), accountId, date, amount, category: 'income', merchant: description, isRecurring: false },
            ],
          }
        }),

      addUnexpectedBill: (description, amount, date) =>
        set((s) => {
          const accountId = s.accounts.find((a) => a.type === 'checking')?.id ?? s.accounts[0]?.id ?? ''
          let categories = s.categories
          let unexpectedCategory = categories.find((c) => c.name === 'Unexpected')
          if (!unexpectedCategory) {
            unexpectedCategory = {
              id: nextId('cat'),
              name: 'Unexpected',
              monthlyTarget: 0,
              rollover: false,
              rolloverBalance: 0,
              archived: false,
              icon: '⚠️',
              color: 'var(--color-chart-4)',
            }
            categories = [...categories, unexpectedCategory]
          }
          return {
            categories,
            transactions: [
              ...s.transactions,
              {
                id: nextId('txn'),
                accountId,
                date,
                amount: -Math.abs(amount),
                category: unexpectedCategory.id,
                merchant: description,
                isRecurring: false,
              },
            ],
          }
        }),

      importTransactions: (rows) => {
        let imported = 0
        set((s) => {
          let categories = s.categories
          let uncategorized = categories.find((c) => c.name === 'Uncategorized')
          const newTxns: Transaction[] = rows.map((r) => {
            let categoryId: string
            if (r.amount > 0) {
              categoryId = 'income'
            } else {
              const matched = applyCategoryRules(r.merchant, s.categoryRules)
              if (matched) {
                categoryId = matched
              } else {
                if (!uncategorized) {
                  uncategorized = {
                    id: nextId('cat'),
                    name: 'Uncategorized',
                    monthlyTarget: 0,
                    rollover: false,
                    rolloverBalance: 0,
                    archived: false,
                    icon: '📥',
                    color: 'var(--color-chart-6)',
                  }
                  categories = [...categories, uncategorized]
                }
                categoryId = uncategorized.id
              }
            }
            imported += 1
            return {
              id: nextId('txn'),
              accountId: r.accountId,
              date: r.date,
              amount: r.amount,
              category: categoryId,
              merchant: r.merchant,
              isRecurring: false,
            }
          })
          return { categories, transactions: [...s.transactions, ...newTxns] }
        })
        return imported
      },

      addCategory: (c) =>
        set((s) => ({
          categories: [...s.categories, { ...c, id: nextId('cat'), archived: false, rolloverBalance: 0 }],
        })),
      updateCategory: (id, patch) =>
        set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      archiveCategory: (id) =>
        set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, archived: true } : c)) })),

      addCategoryRule: (matchText, categoryId) =>
        set((s) => ({
          categoryRules: [...s.categoryRules, { id: nextId('rule'), matchText: matchText.trim().toLowerCase(), categoryId }],
        })),
      removeCategoryRule: (id) => set((s) => ({ categoryRules: s.categoryRules.filter((r) => r.id !== id) })),

      addAccount: (a) => set((s) => ({ accounts: [...s.accounts, { ...a, id: nextId('acct') }] })),
      updateAccount: (id, patch) =>
        set((s) => ({ accounts: s.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
      removeAccount: (id) => set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })),

      addDebt: (d) => set((s) => ({ debts: [...s.debts, { ...d, id: nextId('debt') }] })),
      updateDebt: (id, patch) => set((s) => ({ debts: s.debts.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
      removeDebt: (id) => set((s) => ({ debts: s.debts.filter((d) => d.id !== id) })),

      startChallenge: (templateId, dates, targetAmount) =>
        set((s) => ({
          challenges: [
            ...s.challenges,
            { id: nextId('chal'), templateId, startDate: dates.startDate, endDate: dates.endDate, targetAmount },
          ],
        })),
      abandonChallenge: (id) => set((s) => ({ challenges: s.challenges.filter((c) => c.id !== id) })),
      dismissCheckInWeek: (weekKey) => set((s) => ({ dismissedCheckInWeeks: [...s.dismissedCheckInWeeks, weekKey] })),

      addSinkingFund: (f) =>
        set((s) => ({
          sinkingFunds: [
            ...s.sinkingFunds,
            { ...f, id: nextId('fund'), status: 'active', currentAmount: f.currentAmount ?? 0 },
          ],
        })),
      updateSinkingFund: (id, patch) =>
        set((s) => ({ sinkingFunds: s.sinkingFunds.map((f) => (f.id === id ? { ...f, ...patch } : f)) })),
      contributeSinkingFund: (id, amount) =>
        set((s) => ({
          sinkingFunds: s.sinkingFunds.map((f) =>
            f.id === id ? { ...f, currentAmount: Math.min(f.targetAmount, f.currentAmount + amount) } : f,
          ),
        })),
      setSinkingFundStatus: (id, status) =>
        set((s) => ({ sinkingFunds: s.sinkingFunds.map((f) => (f.id === id ? { ...f, status } : f)) })),

      addSubscription: (sub) =>
        set((s) => ({ subscriptions: [...s.subscriptions, { ...sub, id: nextId('sub') }] })),
      updateSubscription: (id, patch) =>
        set((s) => ({ subscriptions: s.subscriptions.map((sub) => (sub.id === id ? { ...sub, ...patch } : sub)) })),
      removeSubscription: (id) => set((s) => ({ subscriptions: s.subscriptions.filter((sub) => sub.id !== id) })),

      payBillNow: (id) =>
        set((s) => {
          const bill = s.subscriptions.find((sub) => sub.id === id)
          if (!bill) return {}
          const accountId = s.accounts.find((a) => a.type === 'checking')?.id ?? s.accounts[0]?.id ?? ''
          return {
            subscriptions: s.subscriptions.map((sub) =>
              sub.id === id ? { ...sub, nextRenewal: nextRenewalAfter(sub.nextRenewal, sub.billingCycle) } : sub,
            ),
            transactions: [
              ...s.transactions,
              {
                id: nextId('txn'),
                accountId,
                date: todayISO(),
                amount: -Math.abs(bill.amount),
                category: bill.category,
                merchant: bill.name,
                isRecurring: true,
              },
            ],
          }
        }),

      addPaycheck: (p) => set((s) => ({ paychecks: [...s.paychecks, { ...p, id: nextId('pay') }] })),
      removePaycheck: (id) => set((s) => ({ paychecks: s.paychecks.filter((p) => p.id !== id) })),

      dismissInsight: (id) => set((s) => ({ dismissedInsightIds: [...s.dismissedInsightIds, id] })),
      dismissForecastWarning: (date) =>
        set((s) => ({ dismissedForecastWarnings: [...s.dismissedForecastWarnings, date] })),

      startTutorial: () => set({ showTutorial: true }),
      endTutorial: () => set({ showTutorial: false, tutorialSeen: true }),

      resetAllData: () => {
        set({
          profile: emptyProfile(),
          accounts: [],
          transactions: [],
          categories: [],
          paychecks: [],
          sinkingFunds: [],
          subscriptions: [],
          debts: [],
          challenges: [],
          categoryRules: [],
          dismissedCheckInWeeks: [],
          dismissedInsightIds: [],
          budgetMode: 'monthly',
          currency: 'USD',
          lowBalanceThreshold: 500,
          tutorialSeen: false,
          showTutorial: false,
          dismissedForecastWarnings: [],
        })
      },
    }),
    {
      name: 'clarity-store',
    },
  ),
)

export function useProfile() {
  return useStore((s) => s.profile)
}

// small helper for computing a monthly-equivalent income figure anywhere in the app
export function monthlyIncomeOf(profile: UserProfile): number {
  if (profile.payStructure === 'salary') return profile.incomeAmount
  const multiplier = { weekly: 4.33, biweekly: 2.17, 'semi-monthly': 2, monthly: 1 }[profile.payFrequency] ?? 1
  return profile.incomeAmount * multiplier
}