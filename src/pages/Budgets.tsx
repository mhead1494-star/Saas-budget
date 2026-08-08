import { useState } from 'react'
import clsx from 'clsx'
import { useStore } from '../store/useStore'
import { MonthlyBudgetView } from '../components/budgets/MonthlyBudgetView'
import { PaycheckBudgetView } from '../components/budgets/PaycheckBudgetView'
import { IncomeAdjustmentsCard } from '../components/budgets/IncomeAdjustmentsCard'
import { RecurringBillsCard } from '../components/budgets/RecurringBillsCard'
import { ImportCsvModal } from '../components/ImportCsvModal'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export function Budgets() {
  const budgetMode = useStore((s) => s.budgetMode)
  const setBudgetMode = useStore((s) => s.setBudgetMode)
  const [importOpen, setImportOpen] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">Budgets</h1>
          <p className="mt-1 text-sm text-text-muted">Envelope-style monthly budgets or per-paycheck allocation.</p>
        </div>
        <div className="inline-flex rounded-xl border border-border bg-bg-alt p-1" role="tablist" aria-label="Budget mode">
          {(['monthly', 'paycheck'] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={budgetMode === m}
              onClick={() => setBudgetMode(m)}
              className={clsx(
                'focus-ring rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors',
                budgetMode === m ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text',
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3 border-primary/20 bg-accent/30">
        <div>
          <p className="text-sm font-semibold text-text">Establish a baseline</p>
          <p className="text-xs text-text-muted">
            Import last month's bank statement to see how your actual spending compares to these budgets.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setImportOpen(true)}>
          Import statement
        </Button>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <IncomeAdjustmentsCard />
        <RecurringBillsCard />
      </div>

      {budgetMode === 'monthly' ? <MonthlyBudgetView /> : <PaycheckBudgetView />}

      <ImportCsvModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}
