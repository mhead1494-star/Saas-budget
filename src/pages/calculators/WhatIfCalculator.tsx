import { useMemo, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import { CalculatorLayout, NumberField, ResultStat } from '../../components/calculators/CalculatorLayout'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { simulateWhatIf } from '../../lib/whatIf'
import { formatCurrency } from '../../lib/format'
import { useStore } from '../../store/useStore'
import type { Debt } from '../../types'

const SEED_DEBTS: Debt[] = [
  { id: 'seed-1', name: 'Credit Card', balance: 6000, ratePct: 22, minPayment: 150 },
  { id: 'seed-2', name: 'Car Loan', balance: 12000, ratePct: 6.5, minPayment: 280 },
]

let debtCounter = 0
function newDebt(): Debt {
  debtCounter += 1
  return { id: `whatif-debt-${debtCounter}`, name: `Debt ${debtCounter}`, balance: 5000, ratePct: 18, minPayment: 150 }
}

export function WhatIfCalculator() {
  const myDebts = useStore((s) => s.debts)
  const accounts = useStore((s) => s.accounts)
  const bestSavingsRate = Math.max(0, ...accounts.filter((a) => a.type === 'savings').map((a) => a.interestRatePct ?? 0))

  const [debts, setDebts] = useState<Debt[]>(() => (myDebts.length > 0 ? myDebts : SEED_DEBTS))
  const [extraMonthly, setExtraMonthly] = useState(200)
  const [horizonMonths, setHorizonMonths] = useState(24)
  const [savingsApy, setSavingsApy] = useState(bestSavingsRate || 4)

  const result = useMemo(() => simulateWhatIf({ debts, extraMonthly, horizonMonths, savingsApy }), [debts, extraMonthly, horizonMonths, savingsApy])

  function updateDebt(id: string, patch: Partial<Debt>) {
    setDebts((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }

  return (
    <CalculatorLayout
      icon="⚖️"
      title="Debt vs. Savings Simulator"
      description="See whether extra cash is better spent paying down debt faster or growing your savings."
      inputs={
        <Card className="flex flex-col gap-4">
          {myDebts.length > 0 && (
            <Button variant="secondary" size="sm" onClick={() => setDebts(myDebts)}>
              Load my debts ({myDebts.length})
            </Button>
          )}
          {debts.length === 0 ? (
            <p className="text-sm text-text-muted">No debts — every extra dollar goes to savings in both scenarios.</p>
          ) : (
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
                    <button
                      onClick={() => setDebts((ds) => ds.filter((x) => x.id !== d.id))}
                      aria-label={`Remove ${d.name}`}
                      className="focus-ring shrink-0 rounded-full p-1 text-text-muted hover:bg-bg-alt hover:text-danger"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <label className="flex flex-col gap-1 text-text-muted">
                      Balance
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={d.balance}
                        onChange={(e) => updateDebt(d.id, { balance: parseFloat(e.target.value) || 0 })}
                        className="focus-ring rounded-lg border border-border bg-surface px-2 py-1"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-text-muted">
                      Rate %
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={0.1}
                        value={d.ratePct}
                        onChange={(e) => updateDebt(d.id, { ratePct: parseFloat(e.target.value) || 0 })}
                        className="focus-ring rounded-lg border border-border bg-surface px-2 py-1"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-text-muted">
                      Min payment
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={d.minPayment}
                        onChange={(e) => updateDebt(d.id, { minPayment: parseFloat(e.target.value) || 0 })}
                        className="focus-ring rounded-lg border border-border bg-surface px-2 py-1"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={() => setDebts((ds) => [...ds, newDebt()])}>
            + Add debt
          </Button>
          <NumberField id="extra-monthly" label="Extra cash available per month" value={extraMonthly} onChange={setExtraMonthly} prefix="$" step={10} />
          <NumberField id="horizon" label="Time horizon" value={horizonMonths} onChange={setHorizonMonths} min={1} max={360} suffix="months" />
          <NumberField id="savings-apy" label="Savings interest rate (APY)" value={savingsApy} onChange={setSavingsApy} min={0} max={20} step={0.1} suffix="%" hint="Prefilled from your highest-rate savings account, if any." />
        </Card>
      }
      results={
        <div className="flex flex-col gap-4">
          <Card className="border-primary/20 bg-accent/40">
            <p className="text-sm font-medium text-text">{result.verdict}</p>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader title="Debt first" subtitle="Extra cash pays down debt, then compounds as savings" />
              <div className="grid grid-cols-2 gap-3">
                <ResultStat label="Ending debt" value={formatCurrency(result.debtFirst.endingDebtBalance)} tone={result.debtFirst.endingDebtBalance > 0 ? 'danger' : 'success'} />
                <ResultStat label="Ending savings" value={formatCurrency(result.debtFirst.endingSavings)} tone="success" />
                <ResultStat label="Interest paid" value={formatCurrency(result.debtFirst.interestPaid)} tone="danger" />
                <ResultStat label="Net position" value={formatCurrency(result.debtFirst.netPosition)} />
              </div>
            </Card>
            <Card>
              <CardHeader title="Save first" subtitle="Debts get minimum payments only; extra cash compounds as savings" />
              <div className="grid grid-cols-2 gap-3">
                <ResultStat label="Ending debt" value={formatCurrency(result.saveFirst.endingDebtBalance)} tone={result.saveFirst.endingDebtBalance > 0 ? 'danger' : 'success'} />
                <ResultStat label="Ending savings" value={formatCurrency(result.saveFirst.endingSavings)} tone="success" />
                <ResultStat label="Interest paid" value={formatCurrency(result.saveFirst.interestPaid)} tone="danger" />
                <ResultStat label="Net position" value={formatCurrency(result.saveFirst.netPosition)} />
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Net position over time" subtitle="Savings minus remaining debt, month by month" />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `Mo ${v}`} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v, { compact: true })} />
                  <RTooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    labelFormatter={(month) => `Month ${month}`}
                    contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, color: 'var(--color-text)', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="debtFirstNetPosition" name="Debt first" stroke="var(--color-chart-5)" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="saveFirstNetPosition" name="Save first" stroke="var(--color-chart-4)" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      }
    />
  )
}
