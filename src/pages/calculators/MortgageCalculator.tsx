import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import { CalculatorLayout, NumberField, ResultStat } from '../../components/calculators/CalculatorLayout'
import { Card, CardHeader } from '../../components/ui/Card'
import { calcMortgage } from '../../lib/calculators'
import { formatCurrency, formatCurrencyPrecise } from '../../lib/format'

export function MortgageCalculator() {
  const [homePrice, setHomePrice] = useState(450000)
  const [downPayment, setDownPayment] = useState(90000)
  const [ratePct, setRatePct] = useState(6.5)
  const [termYears, setTermYears] = useState(30)

  const result = useMemo(() => calcMortgage({ homePrice, downPayment, ratePct, termYears }), [homePrice, downPayment, ratePct, termYears])

  return (
    <CalculatorLayout
      icon="🏡"
      title="Mortgage Calculator"
      description="Estimate your monthly payment, amortization schedule, and total interest."
      inputs={
        <Card className="flex flex-col gap-4">
          <NumberField id="home-price" label="Home price" value={homePrice} onChange={setHomePrice} prefix="$" step={1000} />
          <NumberField id="down-payment" label="Down payment" value={downPayment} onChange={setDownPayment} prefix="$" max={homePrice} step={1000} />
          <NumberField id="mortgage-rate" label="Interest rate" value={ratePct} onChange={setRatePct} step={0.05} max={20} suffix="%" />
          <NumberField id="mortgage-term" label="Loan term" value={termYears} onChange={setTermYears} min={1} max={40} suffix="years" />
        </Card>
      }
      results={
        <div className="flex flex-col gap-4">
          <Card>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <ResultStat label="Loan amount" value={formatCurrency(result.loanAmount)} />
              <ResultStat label="Monthly payment" value={formatCurrencyPrecise(result.monthlyPayment)} />
              <ResultStat label="Total interest" value={formatCurrency(result.totalInterest)} tone="danger" />
              <ResultStat label="Total paid" value={formatCurrency(result.totalPaid)} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Amortization" subtitle="Remaining balance & cumulative interest by year" />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.yearlySchedule} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="year" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `Yr ${v}`} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v, { compact: true })} />
                  <RTooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    labelFormatter={(year) => `Year ${year}`}
                    contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, color: 'var(--color-text)', fontSize: 12 }}
                  />
                  <Line type="monotone" dataKey="balance" name="Remaining balance" stroke="var(--color-primary)" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="cumulativeInterest" name="Cumulative interest" stroke="var(--color-danger)" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex justify-center gap-4 text-xs text-text-muted">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--color-primary)' }} /> Remaining balance</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--color-danger)' }} /> Cumulative interest</span>
            </div>
          </Card>
        </div>
      }
    />
  )
}
