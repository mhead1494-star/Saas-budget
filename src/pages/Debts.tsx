import { useMemo, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import clsx from 'clsx'
import { useStore } from '../store/useStore'
import { Card, CardHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { DebtRow } from '../components/debts/DebtRow'
import { AddDebtForm } from '../components/debts/AddDebtForm'
import { calcDebtPayoff } from '../lib/calculators'
import { formatCurrency, CURRENCY_SYMBOLS, getCurrency } from '../lib/format'

export function Debts() {
  const debts = useStore((s) => s.debts)
  const [extraPayment, setExtraPayment] = useState(100)
  const [strategy, setStrategy] = useState<'avalanche' | 'snowball'>('avalanche')

  const totalDebt = debts.reduce((s, d) => s + d.balance, 0)
  const totalMinPayments = debts.reduce((s, d) => s + d.minPayment, 0)
  const weightedRate = totalDebt > 0 ? debts.reduce((s, d) => s + d.ratePct * d.balance, 0) / totalDebt : 0

  const { snowball, avalanche, baseline } = useMemo(() => {
    if (debts.length === 0) return { snowball: null, avalanche: null, baseline: null }
    const withExtra = calcDebtPayoff(debts, extraPayment)
    const noExtra = calcDebtPayoff(debts, 0)
    return { ...withExtra, baseline: noExtra.avalanche }
  }, [debts, extraPayment])

  const active = strategy === 'snowball' ? snowball : avalanche
  const interestSaved = active && baseline ? Math.max(0, baseline.totalInterest - active.totalInterest) : 0
  const monthsSaved = active && baseline ? Math.max(0, baseline.months - active.months) : 0

  const chartData = useMemo(() => {
    if (!snowball || !avalanche) return []
    const length = Math.max(snowball.timeline.length, avalanche.timeline.length)
    return Array.from({ length }, (_, i) => ({
      month: i + 1,
      snowball: snowball.timeline[i]?.totalBalance ?? 0,
      avalanche: avalanche.timeline[i]?.totalBalance ?? 0,
    }))
  }, [snowball, avalanche])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Debts</h1>
        <p className="mt-1 text-sm text-text-muted">Track what you owe and get a plan to pay it off faster.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-xs font-medium text-text-muted">Total debt</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(totalDebt)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Number of debts</p>
          <p className="mt-2 text-2xl font-bold text-text">{debts.length}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Weighted avg. rate</p>
          <p className="mt-2 text-2xl font-bold text-text">{weightedRate.toFixed(1)}%</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Total min. payments</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(totalMinPayments)}/mo</p>
        </Card>
      </div>

      <Card>
        <CardHeader title="Your debts" />
        {debts.length === 0 ? (
          <EmptyState
            icon="💳"
            title="No debts tracked"
            description="Add what you owe to get a personalized payoff plan and see how much extra payments actually save you."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {debts.map((d) => (
              <DebtRow key={d.id} debt={d} />
            ))}
          </div>
        )}
        <div className="mt-3">
          <AddDebtForm />
        </div>
      </Card>

      {debts.length > 0 && active && baseline && (
        <>
          <Card className="border-primary/30 bg-accent/30">
            <CardHeader title="Your payoff plan" subtitle="Advice based on the debts above" />
            <p className="text-sm text-text">
              Paying <span className="font-semibold">{formatCurrency(extraPayment)}/mo extra</span> on top of your
              minimums, in <span className="font-semibold">{strategy}</span> order
              {active.payoffOrder.length > 0 && <> ({active.payoffOrder.join(' → ')})</>}, makes you{' '}
              <span className="font-semibold">debt-free in {active.months} months</span> — that's{' '}
              <span className="font-semibold text-success">
                {monthsSaved > 0 ? `${monthsSaved} months faster` : 'the same timeline'}
              </span>{' '}
              and{' '}
              <span className="font-semibold text-success">{formatCurrency(interestSaved)} less interest</span> than
              paying only the minimums.
            </p>
          </Card>

          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-xs flex-1">
                <label htmlFor="extra-payment" className="text-sm font-medium text-text">
                  Extra monthly payment
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-sm text-text-muted">{CURRENCY_SYMBOLS[getCurrency()]}</span>
                  <input
                    id="extra-payment"
                    type="number"
                    min={0}
                    step="0.01"
                    value={extraPayment}
                    onChange={(e) => setExtraPayment(parseFloat(e.target.value) || 0)}
                    className="focus-ring w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text"
                  />
                </div>
              </div>
              <div className="inline-flex rounded-xl border border-border bg-bg-alt p-1">
                {(['avalanche', 'snowball'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStrategy(s)}
                    className={clsx(
                      'focus-ring rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors',
                      strategy === s ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text',
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-text-muted">Debt-free in</p>
                <p className="mt-1 text-xl font-bold text-text">{active.months} mo</p>
              </div>
              <div>
                <p className="text-xs font-medium text-text-muted">Total interest paid</p>
                <p className="mt-1 text-xl font-bold text-danger">{formatCurrency(active.totalInterest)}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-text-muted">Interest saved vs. minimums</p>
                <p className="mt-1 text-xl font-bold text-success">{formatCurrency(interestSaved)}</p>
              </div>
            </div>

            <div className="mt-6 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `Mo ${v}`} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v, { compact: true })} />
                  <RTooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    labelFormatter={(month) => `Month ${month}`}
                    contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, color: 'var(--color-text)', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="avalanche" stroke="var(--color-chart-5)" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="snowball" stroke="var(--color-chart-4)" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
