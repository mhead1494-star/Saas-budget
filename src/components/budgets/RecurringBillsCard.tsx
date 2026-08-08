import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { useStore } from '../../store/useStore'
import { Card, CardHeader } from '../ui/Card'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { formatCurrency, formatDate, daysBetween, todayISO } from '../../lib/format'

export function RecurringBillsCard() {
  const subscriptions = useStore((s) => s.subscriptions)
  const categories = useStore((s) => s.categories)
  const payBillNow = useStore((s) => s.payBillNow)

  const today = todayISO()
  const d = new Date(today + 'T00:00:00')
  const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10)

  const dueThisMonth = subscriptions
    .filter((s) => s.nextRenewal <= endOfMonth)
    .sort((a, b) => (a.nextRenewal < b.nextRenewal ? -1 : 1))

  return (
    <Card>
      <CardHeader
        title="This month's bills"
        subtitle={`${dueThisMonth.length} due · manage the full list on the Bills page`}
        action={
          <Link to="/bills" className="focus-ring text-xs font-medium text-primary hover:underline">
            View all bills →
          </Link>
        }
      />
      {dueThisMonth.length === 0 ? (
        <p className="text-sm text-text-muted">No bills due this month — add recurring bills from the Bills page.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {dueThisMonth.map((s) => {
            const cat = categories.find((c) => c.id === s.category)
            const days = daysBetween(today, s.nextRenewal)
            return (
              <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg bg-bg-alt px-3 py-2 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-text">
                  <span aria-hidden="true">{cat?.icon ?? '🧾'}</span>
                  <span className="truncate">{s.name}</span>
                  {days < 0 ? (
                    <Badge tone="danger">Overdue</Badge>
                  ) : days <= 7 ? (
                    <Badge tone="warning">{days === 0 ? 'Today' : `${days}d`}</Badge>
                  ) : (
                    <span className="shrink-0 text-xs text-text-muted">{formatDate(s.nextRenewal)}</span>
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={clsx('font-medium text-text')}>{formatCurrency(s.amount)}</span>
                  <Button variant="secondary" size="sm" onClick={() => payBillNow(s.id)}>
                    Mark as paid
                  </Button>
                </span>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
