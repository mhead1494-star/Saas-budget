import type { Account, AccountType, Debt, Transaction } from '../types'

const ACCOUNT_ICONS: Record<AccountType, string> = {
  checking: '🏦',
  savings: '🐖',
  investment: '📈',
  credit: '💳',
}

export interface NetWorthBreakdownItem {
  id: string
  label: string
  value: number
  icon: string
  kind: 'asset' | 'liability'
}

export interface NetWorthResult {
  netWorth: number
  assets: number
  liabilities: number
  breakdown: NetWorthBreakdownItem[]
}

export function computeNetWorth(accounts: Account[], debts: Debt[]): NetWorthResult {
  const assetAccounts = accounts.filter((a) => a.type !== 'credit')
  const liabilityAccounts = accounts.filter((a) => a.type === 'credit')

  const assets = assetAccounts.reduce((s, a) => s + a.balance, 0)
  const liabilities = liabilityAccounts.reduce((s, a) => s + a.balance, 0) + debts.reduce((s, d) => s + d.balance, 0)

  const breakdown: NetWorthBreakdownItem[] = [
    ...assetAccounts.map((a) => ({ id: a.id, label: a.name, value: a.balance, icon: ACCOUNT_ICONS[a.type], kind: 'asset' as const })),
    ...liabilityAccounts.map((a) => ({ id: a.id, label: a.name, value: a.balance, icon: ACCOUNT_ICONS[a.type], kind: 'liability' as const })),
    ...debts.map((d) => ({ id: d.id, label: d.name, value: d.balance, icon: '💳', kind: 'liability' as const })),
  ]

  return { netWorth: assets - liabilities, assets, liabilities, breakdown }
}

/**
 * Illustrative net-worth trend: checking balance is reconstructed by
 * un-applying transactions (the same technique the dashboard's balance trend
 * uses), while savings/investment balances and debts — which have no
 * transaction ledger in this app — are held flat at today's value. So the
 * line reflects real month-to-month movement in checking, layered on a
 * static snapshot of everything else.
 */
export function netWorthTrend(accounts: Account[], debts: Debt[], transactions: Transaction[], months: number): { label: string; netWorth: number }[] {
  const today = new Date()
  const todayStr = today.toISOString().slice(0, 10)

  const checkingCurrent = accounts.filter((a) => a.type === 'checking').reduce((s, a) => s + a.balance, 0)
  const staticAssets = accounts.filter((a) => a.type === 'savings' || a.type === 'investment').reduce((s, a) => s + a.balance, 0)
  const staticLiabilities = accounts.filter((a) => a.type === 'credit').reduce((s, a) => s + a.balance, 0) + debts.reduce((s, d) => s + d.balance, 0)

  const points: { label: string; netWorth: number }[] = []
  for (let monthsAgo = months - 1; monthsAgo >= 0; monthsAgo--) {
    const isCurrent = monthsAgo === 0
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() - monthsAgo + 1, 0)
    const cutoff = isCurrent ? todayStr : lastDayOfMonth.toISOString().slice(0, 10)
    const sumAfterCutoff = transactions.filter((t) => t.date > cutoff).reduce((s, t) => s + t.amount, 0)
    // Floored at 0, same rationale as the dashboard's balance trend: this is a
    // reconstructed illustrative checking balance, not real history, so it
    // shouldn't render as an impossible-looking large negative a few months
    // back just because current checking happens to be low. Total net worth
    // itself is still allowed to go negative below — that can be real, when
    // liabilities exceed assets.
    const checkingAtPoint = Math.max(0, checkingCurrent - sumAfterCutoff)
    points.push({
      label: lastDayOfMonth.toLocaleDateString('en-US', { month: 'short' }),
      netWorth: Math.round(checkingAtPoint + staticAssets - staticLiabilities),
    })
  }
  return points
}
