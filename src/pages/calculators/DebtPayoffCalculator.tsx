import { useMemo, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import { CalculatorLayout, NumberField, ResultStat } from '../../components/calculators/CalculatorLayout'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { calcDebtPayoff, type Debt } from '../../lib/calculators'
import { formatCurrency } from '../../lib/format'
import { useStore } from '../../store/useStore'
import clsx from 'clsx'

let debtCounter = 0
function newDebt(): Debt {
  debtCounter += 1
  return { id: `debt-${debtCounter}`, name: `Debt ${debtCounter}`, balance: 5000, ratePct: 18, minPayment: 150 }
}

export function DebtPayoffCalculator() {
  const myDebts = useStore((s) => s.debts)
  const [debts, setDebts] = useState<Debt[]>(() => [
    { id: 'debt-seed-1', name: 'Credit Card', balance: 6000, ratePct: 22, minPayment: 150 },
    { id: 'debt-seed-2', name: 'Car Loan', balance: 12000, ratePct: 6.5, minPayment: 280 },
  ])
  const [extraPayment, setExtraPayment] = useState(200)
  const [strategy, setStrategy] = useState<'snowball' | 'avalanche'>('avalanche')

  const { snowball, avalanche } = useMemo(() => calcDebtPayoff(debts, extraPayment), [debts, extraPayment])
  const active = strategy === 'snowball' ? snowball : avalanche

  const chartData = useMemo(() => {
    const length = Math.max(snowball.timeline.length, avalanche.timeline.length)
    return Array.from({ length }, (_, i) => ({
      month: i + 1,
      snowball: snowball.timeline[i]?.totalBalance ?? 0,
      avalanche: avalanche.timeline[i]?.totalBalance ?? 0,
    }))
  }, [snowball, avalanche])

  function updateDebt(id: string, patch: Partial<Debt>) {
    setDebts((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }

  return (
    <CalculatorLayout
      icon="💳"
      title="Debt Payoff Calculator"
      description="Compare Snowball (smallest balance first) vs. Avalanche (highest rate first)."
      inputs={
        <Card className="flex flex-col gap-4">
          {myDebts.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setDebts(myDebts.map((d) => ({ id: d.id, name: d.name, balance: d.balance, ratePct: d.ratePct, minPayment: d.minPayment })))
              }
            >
              Load my debts ({myDebts.length})
            </Button>
          )}
          <div className="flex flex-col gap-3">
            {debts.map((d) => (
              <div key={d.id} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={d.name}
                    onChange={(e) => updateDebt(d.id, { name: e.target.value })}
                    className="focus-ring w-full rounded-lg border-0 bg-transparent text-sm font-medium text-text"
                    aria-label="Debt name"
                  />
                  {debts.length > 1 && (
                    <button
                      onClick={() => setDebts((ds) => ds.filter((x) => x.id !== d.id))}
                      aria-label={`Remove ${d.name}`}
                      className="focus-ring shrink-0 rounded-full p-1 text-text-muted hover:bg-bg-alt hover:text-danger"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                  <label className="flex flex-col gap-1 text-text-muted">
                    Balance
                    <input type="number" min={0} step="0.01" value={d.balance} onChange={(e) => updateDebt(d.id, { balance: parseFloat(e.target.value) || 0 })} className="focus-ring rounded-lg border border-border bg-surface px-2 py-1" />
                  </label>
                  <label className="flex flex-col gap-1 text-text-muted">
                    Rate %
                    <input type="number" min={0} max={100} step={0.1} value={d.ratePct} onChange={(e) => updateDebt(d.id, { ratePct: parseFloat(e.target.value) || 0 })} className="focus-ring rounded-lg border border-border bg-surface px-2 py-1" />
                  </label>
                  <label className="flex flex-col gap-1 text-text-muted">
                    Min payment
                    <input type="number" min={0} step="0.01" value={d.minPayment} onChange={(e) => updateDebt(d.id, { minPayment: parseFloat(e.target.value) || 0 })} className="focus-ring rounded-lg border border-border bg-surface px-2 py-1" />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={() => setDebts((ds) => [...ds, newDebt()])}>
            + Add debt
          </Button>
          <NumberField id="extra-payment" label="Extra monthly payment" value={extraPayment} onChange={setExtraPayment} prefix="$" hint="Applied on top of all minimum payments" />
        </Card>
      }
      results={
        <div className="flex flex-col gap-4">
          <div className="inline-flex w-fit rounded-xl border border-border bg-bg-alt p-1">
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

          <Card>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <ResultStat label="Debt-free in" value={`${active.months} mo`} />
              <ResultStat label="Total interest paid" value={formatCurrency(active.totalInterest)} tone="danger" />
              <ResultStat label="Payoff order" value={active.payoffOrder.join(' → ') || '—'} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Payoff timeline" subtitle="Total remaining balance across all debts, by strategy" />
            <div className="h-64 w-full">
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
        </div>
      }
    />
  )
}
