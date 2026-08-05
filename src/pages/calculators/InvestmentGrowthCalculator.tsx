import { useMemo, useState } from 'react'
import { Bar, CartesianGrid, ComposedChart, Legend, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import { CalculatorLayout, NumberField, ResultStat } from '../../components/calculators/CalculatorLayout'
import { Card, CardHeader } from '../../components/ui/Card'
import { Select } from '../../components/ui/Field'
import { calcInvestmentGrowth } from '../../lib/calculators'
import { formatCurrency } from '../../lib/format'

export function InvestmentGrowthCalculator() {
  const [initialAmount, setInitialAmount] = useState(10000)
  const [monthlyContribution, setMonthlyContribution] = useState(400)
  const [ratePct, setRatePct] = useState(8)
  const [years, setYears] = useState(20)
  const [compoundingPerYear, setCompoundingPerYear] = useState(12)

  const result = useMemo(
    () => calcInvestmentGrowth({ initialAmount, monthlyContribution, ratePct, years, compoundingPerYear }),
    [initialAmount, monthlyContribution, ratePct, years, compoundingPerYear],
  )

  return (
    <CalculatorLayout
      icon="📈"
      title="Investment Growth Calculator"
      description="See how contributions and compounding returns build wealth over time."
      inputs={
        <Card className="flex flex-col gap-4">
          <NumberField id="ig-initial" label="Initial amount" value={initialAmount} onChange={setInitialAmount} prefix="$" />
          <NumberField id="ig-contribution" label="Monthly contribution" value={monthlyContribution} onChange={setMonthlyContribution} prefix="$" />
          <NumberField id="ig-rate" label="Expected annual return" value={ratePct} onChange={setRatePct} step={0.1} max={25} suffix="%" />
          <NumberField id="ig-years" label="Years" value={years} onChange={setYears} min={1} max={60} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ig-compounding" className="text-sm font-medium text-text">
              Compounding frequency
            </label>
            <Select id="ig-compounding" value={compoundingPerYear} onChange={(e) => setCompoundingPerYear(parseInt(e.target.value))}>
              <option value={12}>Monthly</option>
              <option value={4}>Quarterly</option>
              <option value={1}>Annually</option>
            </Select>
          </div>
        </Card>
      }
      results={
        <div className="flex flex-col gap-4">
          <Card>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <ResultStat label="Final balance" value={formatCurrency(result.finalBalance)} />
              <ResultStat label="Total contributions" value={formatCurrency(result.totalContributions)} />
              <ResultStat label="Growth from returns" value={formatCurrency(result.totalGrowth)} tone="success" />
            </div>
          </Card>
          <Card>
            <CardHeader title="Contributions vs. growth" subtitle="Stacked by year" />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={result.series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="year" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `Yr ${v}`} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v, { compact: true })} />
                  <RTooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    labelFormatter={(year) => `Year ${year}`}
                    contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, color: 'var(--color-text)', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="contributions" stackId="a" fill="var(--color-chart-3)" name="Contributions" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="growth" stackId="a" fill="var(--color-chart-1)" name="Growth" radius={[4, 4, 0, 0]} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      }
    />
  )
}
