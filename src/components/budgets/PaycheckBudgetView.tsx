import { useStore } from '../../store/useStore'
import { addDays, formatCurrency, formatDate, todayISO } from '../../lib/format'
import { FREQUENCY_STEP_DAYS } from '../../lib/paychecks'
import { CategoryRow } from './CategoryRow'
import { AddCategoryForm } from './AddCategoryForm'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { Badge } from '../ui/Badge'

export function PaycheckBudgetView() {
  const allCategories = useStore((s) => s.categories)
  const categories = allCategories.filter((c) => !c.archived)
  const transactions = useStore((s) => s.transactions)
  const paychecks = useStore((s) => s.paychecks)
  const profile = useStore((s) => s.profile)

  const today = todayISO()
  const upcoming = [...paychecks].sort((a, b) => (a.date < b.date ? -1 : 1)).filter((p) => p.date >= today)
  const frequency = profile.payFrequency
  const stepDays = FREQUENCY_STEP_DAYS[frequency] ?? 30

  const periodEnd = upcoming[0]?.date ?? addDays(today, stepDays)
  const periodStart = addDays(periodEnd, -stepDays)

  // A month with 3 pay dates for weekly/biweekly earners is simply reflected
  // by however many entries in `upcoming` fall within the next 31 days.
  const paychecksThisMonth = upcoming.filter((p) => addDays(today, 0) <= p.date && p.date <= addDays(today, 31))

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader
          title="Paycheck timeline"
          subtitle={`${frequency.charAt(0).toUpperCase() + frequency.slice(1)} pay · ${paychecksThisMonth.length} paycheck${paychecksThisMonth.length === 1 ? '' : 's'} in the next 31 days`}
        />
        {upcoming.length === 0 ? (
          <EmptyState icon="💵" title="No upcoming paychecks" description="Add a paycheck to build your allocation timeline." />
        ) : (
          <ol className="flex flex-col gap-2">
            {upcoming.slice(0, 6).map((p, i) => (
              <li key={p.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-text">{p.source}</p>
                    <p className="text-xs text-text-muted">{formatDate(p.date, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-text">{formatCurrency(p.amount)}</p>
                  {i === 0 && <Badge tone="info">Current period</Badge>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <Card>
        <CardHeader
          title="Categories — this pay period"
          subtitle={`${formatDate(periodStart)} – ${formatDate(periodEnd)} · funded so far vs. target`}
        />
        {categories.length === 0 ? (
          <EmptyState icon="📊" title="No categories yet" description="Add your first category to start budgeting." />
        ) : (
          <div className="flex flex-col gap-3">
            {categories.map((c) => {
              const periodTarget = Math.round((c.monthlyTarget * stepDays) / 30.44)
              const spent = Math.abs(
                transactions
                  .filter((t) => t.category === c.id && t.amount < 0 && t.date >= periodStart && t.date <= today)
                  .reduce((s, t) => s + t.amount, 0),
              )
              return (
                <CategoryRow key={c.id} category={c} spent={spent} target={periodTarget} periodLabel="Funded so far this period" />
              )
            })}
          </div>
        )}
        <div className="mt-3">
          <AddCategoryForm />
        </div>
      </Card>
    </div>
  )
}
