import { useMemo } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import clsx from 'clsx'
import { useStore } from '../store/useStore'
import { computeNetWorth, netWorthTrend } from '../lib/netWorth'
import { formatCurrency } from '../lib/format'
import { Card, CardHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'

export function NetWorth() {
  const accounts = useStore((s) => s.accounts)
  const debts = useStore((s) => s.debts)
  const transactions = useStore((s) => s.transactions)

  const { netWorth, assets, liabilities, breakdown } = useMemo(() => computeNetWorth(accounts, debts), [accounts, debts])
  const trend = useMemo(() => netWorthTrend(accounts, debts, transactions, 12), [accounts, debts, transactions])

  if (accounts.length === 0 && debts.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-text">Net Worth</h1>
        <EmptyState icon="💎" title="Nothing to show yet" description="Add an account or debt to see your net worth." />
      </div>
    )
  }

  const assetItems = breakdown.filter((b) => b.kind === 'asset')
  const liabilityItems = breakdown.filter((b) => b.kind === 'liability')

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Net Worth</h1>
        <p className="mt-1 text-sm text-text-muted">Everything you own, minus everything you owe.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-text-muted">Net worth</p>
          <p className={clsx('mt-2 text-2xl font-bold', netWorth >= 0 ? 'text-success' : 'text-danger')}>{formatCurrency(netWorth)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Total assets</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(assets)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Total liabilities</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(liabilities)}</p>
        </Card>
      </div>

      <Card>
        <CardHeader title="Net worth trend" subtitle="Last 12 months — checking balance is reconstructed from transactions; savings, investments, and debts are shown at today's value throughout" />
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="netWorthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="label" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="var(--color-text-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v, { compact: true })}
              />
              <RTooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 12,
                  color: 'var(--color-text)',
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="netWorth" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#netWorthFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Assets" />
          {assetItems.length === 0 ? (
            <p className="text-sm text-text-muted">No asset accounts yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {assetItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg bg-bg-alt px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 text-text">
                    {item.icon} {item.label}
                  </span>
                  <span className="font-medium text-success">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <CardHeader title="Liabilities" />
          {liabilityItems.length === 0 ? (
            <p className="text-sm text-text-muted">No liabilities tracked — nice.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {liabilityItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg bg-bg-alt px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 text-text">
                    {item.icon} {item.label}
                  </span>
                  <span className="font-medium text-danger">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
