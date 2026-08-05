import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import { CalculatorLayout, NumberField, ResultStat } from '../../components/calculators/CalculatorLayout'
import { Card, CardHeader } from '../../components/ui/Card'
import { calcFire } from '../../lib/calculators'
import { formatCurrency, formatDate } from '../../lib/format'

export function FireCalculator() {
  const [monthlyExpenses, setMonthlyExpenses] = useState(4000)
  const [savingsRatePct, setSavingsRatePct] = useState(40)
  const [expectedReturnPct, setExpectedReturnPct] = useState(7)
  const [withdrawalRatePct, setWithdrawalRatePct] = useState(4)
  const [currentSavings, setCurrentSavings] = useState(30000)

  const result = useMemo(
    () => calcFire({ monthlyExpenses, savingsRatePct, expectedReturnPct, withdrawalRatePct, currentSavings }),
    [monthlyExpenses, savingsRatePct, expectedReturnPct, withdrawalRatePct, currentSavings],
  )

  return (
    <CalculatorLayout
      icon="🔥"
      title="FIRE Calculator"
      description="Find your FIRE number and estimated timeline to financial independence."
      inputs={
        <Card className="flex flex-col gap-4">
          <NumberField id="fire-expenses" label="Current monthly expenses" value={monthlyExpenses} onChange={setMonthlyExpenses} prefix="$" />
          <NumberField id="fire-savings-rate" label="Savings rate" value={savingsRatePct} onChange={setSavingsRatePct} max={95} suffix="%" hint="% of income saved" />
          <NumberField id="fire-return" label="Expected annual return" value={expectedReturnPct} onChange={setExpectedReturnPct} step={0.1} max={20} suffix="%" />
          <NumberField id="fire-withdrawal" label="Withdrawal rate" value={withdrawalRatePct} onChange={setWithdrawalRatePct} step={0.1} min={1} max={10} suffix="%" hint="Typically 3–4%" />
          <NumberField id="fire-current-savings" label="Current investable savings" value={currentSavings} onChange={setCurrentSavings} prefix="$" />
        </Card>
      }
      results={
        <div className="flex flex-col gap-4">
          <Card>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <ResultStat label="FIRE number" value={formatCurrency(result.fireNumber)} />
              <ResultStat label="Years to FIRE" value={result.yearsToFire >= 80 ? '80+' : `${result.yearsToFire}`} />
              <ResultStat label="Estimated FIRE date" value={result.yearsToFire >= 80 ? '—' : formatDate(result.fireDate, { month: 'long', year: 'numeric' })} tone="success" />
            </div>
          </Card>
          <Card>
            <CardHeader title="Path to your FIRE number" subtitle={`Saving ${formatCurrency(result.annualSavings)}/year`} />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fireFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-warning)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--color-warning)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="year" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `Yr ${v}`} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v, { compact: true })} />
                  <RTooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    labelFormatter={(year) => `Year ${year}`}
                    contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, color: 'var(--color-text)', fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="balance" stroke="var(--color-warning)" strokeWidth={2.5} fill="url(#fireFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      }
    />
  )
}
