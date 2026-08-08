import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore'
import { Card, CardHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { AddBillModal } from '../components/AddBillModal'
import { formatCurrency, formatDate, daysBetween, todayISO } from '../lib/format'

function toMonthly(amount: number, cycle: string): number {
  if (cycle === 'monthly') return amount
  if (cycle === 'yearly') return amount / 12
  if (cycle === 'quarterly') return amount / 3
  if (cycle === 'weekly') return amount * 4.33
  return amount
}

export function Bills() {
  const subscriptions = useStore((s) => s.subscriptions)
  const categories = useStore((s) => s.categories)
  const removeSubscription = useStore((s) => s.removeSubscription)
  const payBillNow = useStore((s) => s.payBillNow)
  const notifyRenewals = useStore((s) => s.notifyRenewals)
  const [addOpen, setAddOpen] = useState(false)

  const today = todayISO()
  const totalMonthly = useMemo(() => subscriptions.reduce((s, sub) => s + toMonthly(sub.amount, sub.billingCycle), 0), [subscriptions])
  const totalAnnual = totalMonthly * 12

  const dueSoon = subscriptions.filter((s) => {
    const d = daysBetween(today, s.nextRenewal)
    return d >= 0 && d <= 7
  })

  const sorted = [...subscriptions].sort((a, b) => (a.nextRenewal < b.nextRenewal ? -1 : 1))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">Bills</h1>
          <p className="mt-1 text-sm text-text-muted">Rent, utilities, subscriptions — every recurring bill in one place.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>+ Add bill</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-text-muted">Monthly total</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(totalMonthly)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Annual total</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(totalAnnual)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Due soon</p>
          <p className="mt-2 text-2xl font-bold text-text">{dueSoon.length}</p>
          <p className="text-xs text-text-muted">in the next 7 days</p>
        </Card>
      </div>

      {notifyRenewals && dueSoon.length > 0 && (
        <Card className="border-info/40 bg-info/5">
          <p className="text-sm font-semibold text-text">
            🔔 {dueSoon.length} bill{dueSoon.length === 1 ? '' : 's'} due in the next 7 days
          </p>
          <p className="mt-1 text-xs text-text-muted">{dueSoon.map((s) => `${s.name} on ${formatDate(s.nextRenewal)}`).join(' · ')}</p>
        </Card>
      )}

      <Card>
        <CardHeader title="All bills" />
        {sorted.length === 0 ? (
          <EmptyState
            icon="🧾"
            title="No bills tracked"
            description="Add the recurring bills you already know about — rent, utilities, subscriptions."
            action={<Button onClick={() => setAddOpen(true)}>Add your first bill</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-text-muted">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Amount</th>
                  <th className="pb-2 font-medium">Cycle</th>
                  <th className="pb-2 font-medium">Next due</th>
                  <th className="pb-2 font-medium">Category</th>
                  <th className="pb-2 font-medium sr-only">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => {
                  const days = daysBetween(today, s.nextRenewal)
                  const cat = categories.find((c) => c.id === s.category)
                  return (
                    <tr key={s.id} className="border-b border-border last:border-0">
                      <td className="py-3 font-medium text-text">{s.name}</td>
                      <td className="py-3 text-text-muted">{formatCurrency(s.amount)}</td>
                      <td className="py-3 capitalize text-text-muted">{s.billingCycle}</td>
                      <td className="py-3 text-text-muted">
                        {formatDate(s.nextRenewal)}
                        {days <= 7 && days >= 0 && (
                          <Badge tone="warning" className="ml-2">
                            {days === 0 ? 'Today' : `${days}d`}
                          </Badge>
                        )}
                        {days < 0 && (
                          <Badge tone="danger" className="ml-2">
                            Overdue
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 text-text-muted">{cat ? `${cat.icon} ${cat.name}` : '—'}</td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="secondary" size="sm" onClick={() => payBillNow(s.id)}>
                            Mark as paid
                          </Button>
                          <button
                            onClick={() => removeSubscription(s.id)}
                            aria-label={`Remove ${s.name}`}
                            className="focus-ring rounded-lg px-2 py-1 text-xs text-text-muted hover:bg-bg-alt hover:text-danger"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AddBillModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
