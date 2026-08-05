import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import { CalculatorLayout, NumberField, ResultStat } from '../../components/calculators/CalculatorLayout'
import { Card, CardHeader } from '../../components/ui/Card'
import { calcRetirement } from '../../lib/calculators'
import { formatCurrency } from '../../lib/format'
import { Button } from '../../components/ui/Button'
import { AddSinkingFundModal } from '../../components/AddSinkingFundModal'

export function RetirementCalculator() {
  const [currentAge, setCurrentAge] = useState(30)
  const [retirementAge, setRetirementAge] = useState(65)
  const [currentSavings, setCurrentSavings] = useState(25000)
  const [monthlyContribution, setMonthlyContribution] = useState(500)
  const [expectedReturnPct, setExpectedReturnPct] = useState(7)
  const [targetAmount, setTargetAmount] = useState(1500000)
  const [saveOpen, setSaveOpen] = useState(false)

  const result = useMemo(
    () => calcRetirement({ currentAge, retirementAge, currentSavings, monthlyContribution, expectedReturnPct, targetAmount }),
    [currentAge, retirementAge, currentSavings, monthlyContribution, expectedReturnPct, targetAmount],
  )

  return (
    <>
    <CalculatorLayout
      icon="🏖️"
      title="Retirement Calculator"
      description="Project your balance at retirement based on contributions and expected returns."
      inputs={
        <Card className="flex flex-col gap-4">
          <NumberField id="current-age" label="Current age" value={currentAge} onChange={setCurrentAge} min={16} max={90} />
          <NumberField id="retirement-age" label="Retirement age" value={retirementAge} onChange={setRetirementAge} min={currentAge + 1} max={100} />
          <NumberField id="current-savings" label="Current savings" value={currentSavings} onChange={setCurrentSavings} prefix="$" />
          <NumberField id="monthly-contribution" label="Monthly contribution" value={monthlyContribution} onChange={setMonthlyContribution} prefix="$" />
          <NumberField id="expected-return" label="Expected annual return" value={expectedReturnPct} onChange={setExpectedReturnPct} step={0.1} max={20} suffix="%" />
          <NumberField id="target-amount" label="Target balance at retirement" value={targetAmount} onChange={setTargetAmount} prefix="$" />
        </Card>
      }
      results={
        <div className="flex flex-col gap-4">
          <Card>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <ResultStat label="Projected balance" value={formatCurrency(result.projectedBalance)} />
              <ResultStat label="Total contributions" value={formatCurrency(result.totalContributions)} />
              <ResultStat label="Growth from returns" value={formatCurrency(result.totalGrowth)} tone="success" />
              <ResultStat
                label={result.shortfall > 0 ? 'Shortfall vs. target' : 'Surplus vs. target'}
                value={formatCurrency(Math.abs(result.shortfall))}
                tone={result.shortfall > 0 ? 'danger' : 'success'}
              />
            </div>
            <div className="mt-4">
              <Button size="sm" variant="secondary" onClick={() => setSaveOpen(true)}>
                Save target as a Sinking Fund
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Balance growth" subtitle={`Age ${currentAge} → ${retirementAge}`} />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="retFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="age" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v, { compact: true })} />
                  <RTooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    labelFormatter={(age) => `Age ${age}`}
                    contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, color: 'var(--color-text)', fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="balance" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#retFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      }
    />
      <AddSinkingFundModal open={saveOpen} onClose={() => setSaveOpen(false)} prefill={{ name: 'Retirement Goal', targetAmount }} />
    </>
  )
}
