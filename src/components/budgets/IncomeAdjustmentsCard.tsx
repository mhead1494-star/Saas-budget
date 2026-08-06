import { useState } from 'react'
import { useStore, monthlyIncomeOf } from '../../store/useStore'
import { Card, CardHeader } from '../ui/Card'
import { Button } from '../ui/Button'
import { formatCurrency, formatDate, todayISO } from '../../lib/format'
import { monthKey } from '../../lib/selectors'
import { AddIncomeAdjustmentModal } from '../AddIncomeAdjustmentModal'

export function IncomeAdjustmentsCard() {
  const profile = useStore((s) => s.profile)
  const transactions = useStore((s) => s.transactions)
  const categories = useStore((s) => s.categories)
  const [modalMode, setModalMode] = useState<'income' | 'bill' | null>(null)

  const thisKey = monthKey(todayISO())
  const expectedIncome = monthlyIncomeOf(profile)
  const unexpectedCategoryId = categories.find((c) => c.name === 'Unexpected')?.id

  const extraIncome = transactions.filter(
    (t) => t.category === 'income' && !t.isRecurring && monthKey(t.date) === thisKey,
  )
  const unexpectedBills = transactions.filter(
    (t) => t.category === unexpectedCategoryId && monthKey(t.date) === thisKey,
  )

  const totalExtraIncome = extraIncome.reduce((s, t) => s + t.amount, 0)

  return (
    <Card>
      <CardHeader
        title="Income this month"
        subtitle={`Expected ${formatCurrency(expectedIncome)}${totalExtraIncome > 0 ? ` + ${formatCurrency(totalExtraIncome)} extra` : ''}`}
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setModalMode('income')}>
              + Extra income
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setModalMode('bill')}>
              + Unexpected bill
            </Button>
          </div>
        }
      />

      {extraIncome.length === 0 && unexpectedBills.length === 0 ? (
        <p className="text-sm text-text-muted">
          No extra income or unexpected bills logged this month. Use the buttons above for one-off overtime, side income, or
          surprise expenses.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {extraIncome.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg bg-bg-alt px-3 py-2 text-sm">
              <span className="text-text">
                💰 {t.merchant} · {formatDate(t.date)}
              </span>
              <span className="font-medium text-success">+{formatCurrency(t.amount)}</span>
            </div>
          ))}
          {unexpectedBills.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg bg-bg-alt px-3 py-2 text-sm">
              <span className="text-text">
                ⚠️ {t.merchant} · {formatDate(t.date)}
              </span>
              <span className="font-medium text-danger">-{formatCurrency(Math.abs(t.amount))}</span>
            </div>
          ))}
        </div>
      )}

      <AddIncomeAdjustmentModal
        open={modalMode !== null}
        onClose={() => setModalMode(null)}
        initialMode={modalMode ?? 'income'}
      />
    </Card>
  )
}
