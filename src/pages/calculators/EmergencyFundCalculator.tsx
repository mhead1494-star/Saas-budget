import { useMemo, useState } from 'react'
import { CalculatorLayout, NumberField, ResultStat } from '../../components/calculators/CalculatorLayout'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { calcEmergencyFund } from '../../lib/calculators'
import { formatCurrency } from '../../lib/format'
import { AddSinkingFundModal } from '../../components/AddSinkingFundModal'

export function EmergencyFundCalculator() {
  const [monthlyExpenses, setMonthlyExpenses] = useState(3200)
  const [desiredMonths, setDesiredMonths] = useState(6)
  const [currentSavings, setCurrentSavings] = useState(2000)
  const [monthlyContribution, setMonthlyContribution] = useState(300)
  const [saveOpen, setSaveOpen] = useState(false)

  const result = useMemo(
    () => calcEmergencyFund({ monthlyExpenses, desiredMonths, currentSavings, monthlyContribution }),
    [monthlyExpenses, desiredMonths, currentSavings, monthlyContribution],
  )
  const pct = result.targetAmount > 0 ? (currentSavings / result.targetAmount) * 100 : 0

  return (
    <>
    <CalculatorLayout
      icon="🛟"
      title="Emergency Fund Calculator"
      description="Find your target emergency fund size and how long it'll take to reach it."
      inputs={
        <Card className="flex flex-col gap-4">
          <NumberField id="ef-expenses" label="Monthly expenses" value={monthlyExpenses} onChange={setMonthlyExpenses} prefix="$" />
          <NumberField id="ef-months" label="Months of coverage desired" value={desiredMonths} onChange={setDesiredMonths} min={1} max={24} />
          <NumberField id="ef-current" label="Current emergency savings" value={currentSavings} onChange={setCurrentSavings} prefix="$" />
          <NumberField id="ef-contribution" label="Monthly contribution" value={monthlyContribution} onChange={setMonthlyContribution} prefix="$" />
        </Card>
      }
      results={
        <div className="flex flex-col gap-4">
          <Card>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <ResultStat label="Target amount" value={formatCurrency(result.targetAmount)} />
              <ResultStat label="Remaining to save" value={formatCurrency(result.remaining)} />
              <ResultStat label="Time to goal" value={Number.isFinite(result.monthsToGoal) ? `${result.monthsToGoal} mo` : '—'} tone="success" />
            </div>
            <div className="mt-4">
              <Button size="sm" variant="secondary" onClick={() => setSaveOpen(true)}>
                Save as a Sinking Fund
              </Button>
            </div>
          </Card>
          <Card>
            <CardHeader title="Progress toward target" />
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium text-text">{formatCurrency(currentSavings)}</span>
              <span className="text-text-muted">of {formatCurrency(result.targetAmount)}</span>
            </div>
            <div className="mt-2">
              <ProgressBar value={pct} height={10} />
            </div>
            <p className="mt-2 text-xs text-text-muted">
              {desiredMonths} months of expenses at {formatCurrency(monthlyExpenses)}/mo = {formatCurrency(result.targetAmount)} target.
            </p>
          </Card>
        </div>
      }
    />
      <AddSinkingFundModal open={saveOpen} onClose={() => setSaveOpen(false)} prefill={{ name: 'Emergency Fund', targetAmount: result.targetAmount }} />
    </>
  )
}
