import { useEffect, useState } from 'react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input } from './ui/Field'
import { useStore } from '../store/useStore'
import { todayISO } from '../lib/format'

interface AddIncomeAdjustmentModalProps {
  open: boolean
  onClose: () => void
  initialMode?: 'income' | 'bill'
}

const INCOME_SUGGESTIONS = ['Overtime', 'Freelance work', 'Sold an item', 'Bonus', 'Gift']
const BILL_SUGGESTIONS = ['Car repair', 'Medical bill', 'Home repair', 'Vet bill', 'Fine']

export function AddIncomeAdjustmentModal({ open, onClose, initialMode = 'income' }: AddIncomeAdjustmentModalProps) {
  const addExtraIncome = useStore((s) => s.addExtraIncome)
  const addUnexpectedBill = useStore((s) => s.addUnexpectedBill)

  const [mode, setMode] = useState<'income' | 'bill'>(initialMode)
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayISO())

  useEffect(() => {
    if (open) setMode(initialMode)
  }, [open, initialMode])

  function reset() {
    setDescription('')
    setAmount('')
    setDate(todayISO())
  }

  function submit() {
    const value = parseFloat(amount)
    if (!description.trim() || Number.isNaN(value) || value <= 0) return
    if (mode === 'income') {
      addExtraIncome(description.trim(), value, date)
    } else {
      addUnexpectedBill(description.trim(), value, date)
    }
    reset()
    onClose()
  }

  const suggestions = mode === 'income' ? INCOME_SUGGESTIONS : BILL_SUGGESTIONS

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title={mode === 'income' ? 'Add extra income' : 'Add unexpected bill'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{mode === 'income' ? 'Add income' : 'Add bill'}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <Button size="sm" variant={mode === 'income' ? 'primary' : 'secondary'} onClick={() => setMode('income')} type="button">
            Extra income
          </Button>
          <Button size="sm" variant={mode === 'bill' ? 'primary' : 'secondary'} onClick={() => setMode('bill')} type="button">
            Unexpected bill
          </Button>
        </div>

        <Field label="Description" htmlFor="adj-description" hint={`e.g. ${suggestions.join(', ')}`}>
          <Input
            id="adj-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={suggestions[0]}
          />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setDescription(s)}
              className="focus-ring rounded-full border border-border bg-bg-alt px-2.5 py-1 text-xs text-text-muted hover:bg-surface-hover"
            >
              {s}
            </button>
          ))}
        </div>
        <Field label="Amount" htmlFor="adj-amount">
          <Input
            id="adj-amount"
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field label="Date" htmlFor="adj-date">
          <Input id="adj-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>
    </Modal>
  )
}
