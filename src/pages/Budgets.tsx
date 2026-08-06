import clsx from 'clsx'
import { useStore } from '../store/useStore'
import { MonthlyBudgetView } from '../components/budgets/MonthlyBudgetView'
import { PaycheckBudgetView } from '../components/budgets/PaycheckBudgetView'
import { IncomeAdjustmentsCard } from '../components/budgets/IncomeAdjustmentsCard'

export function Budgets() {
  const budgetMode = useStore((s) => s.budgetMode)
  const setBudgetMode = useStore((s) => s.setBudgetMode)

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

      <IncomeAdjustmentsCard />

      {budgetMode === 'monthly' ? <MonthlyBudgetView /> : <PaycheckBudgetView />}
    </div>
  )
}
