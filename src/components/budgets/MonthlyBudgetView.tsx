import { useStore } from '../../store/useStore'
import { monthKey, monthSpend } from '../../lib/selectors'
import { CategoryRow } from './CategoryRow'
import { AddCategoryForm } from './AddCategoryForm'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { formatMonthYear } from '../../lib/format'

export function MonthlyBudgetView() {
  const allCategories = useStore((s) => s.categories)
  const categories = allCategories.filter((c) => !c.archived)
  const transactions = useStore((s) => s.transactions)
  const thisKey = monthKey(new Date().toISOString().slice(0, 10))
  const monthLabel = formatMonthYear(new Date().toISOString().slice(0, 10))

  return (
    <Card>
      <CardHeader title="Monthly categories" subtitle={`Envelope budgeting for ${monthLabel}`} />
      {categories.length === 0 ? (
        <EmptyState icon="📊" title="No categories yet" description="Add your first category to start budgeting." />
      ) : (
        <div className="flex flex-col gap-3">
          {categories.map((c) => {
            const spent = monthSpend(transactions, thisKey, c.id)
            const effectiveTarget = c.monthlyTarget + (c.rollover ? c.rolloverBalance : 0)
            return (
              <CategoryRow
                key={c.id}
                category={c}
                spent={spent}
                target={effectiveTarget}
                periodLabel={c.rollover && c.rolloverBalance > 0 ? `Rollover applied: +$${c.rolloverBalance}` : 'This month'}
              />
            )
          })}
        </div>
      )}
      <div className="mt-3">
        <AddCategoryForm />
      </div>
    </Card>
  )
}
