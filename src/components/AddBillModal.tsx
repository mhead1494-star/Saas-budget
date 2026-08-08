import { useState } from 'react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input, Select } from './ui/Field'
import { useStore } from '../store/useStore'
import { todayISO } from '../lib/format'
import { BILL_SUGGESTIONS } from '../data/mockData'
import type { BillingCycle } from '../types'

interface AddBillModalProps {
  open: boolean
  onClose: () => void
}

export function AddBillModal({ open, onClose }: AddBillModalProps) {
  const addSubscription = useStore((s) => s.addSubscription)
  const allCategories = useStore((s) => s.categories)
  const categories = allCategories.filter((c) => !c.archived)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState(9.99)
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly')
  const [nextRenewal, setNextRenewal] = useState(todayISO())
  const [category, setCategory] = useState('')

  function applySuggestion(s: (typeof BILL_SUGGESTIONS)[number]) {
    setName(s.name)
    setAmount(s.amount)
    setBillingCycle(s.billingCycle)
    const cat = categories.find((c) => c.name === s.category)
    if (cat) setCategory(cat.id)
  }

  function submit() {
    if (!name.trim() || amount <= 0) return
    addSubscription({ name: name.trim(), amount, billingCycle, nextRenewal, category: category || categories[0]?.id || '' })
    setName('')
    setAmount(9.99)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add bill"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Add bill</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1.5">
          {BILL_SUGGESTIONS.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => applySuggestion(s)}
              className="focus-ring rounded-full border border-border bg-bg-alt px-2.5 py-1 text-xs text-text-muted hover:bg-surface-hover"
            >
              {s.name}
            </button>
          ))}
        </div>
        <Field label="Name" htmlFor="sub-name">
          <Input id="sub-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rent" />
        </Field>
        <Field label="Amount" htmlFor="sub-amount">
          <Input id="sub-amount" type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} />
        </Field>
        <Field label="Billing cycle" htmlFor="sub-cycle">
          <Select id="sub-cycle" value={billingCycle} onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </Select>
        </Field>
        <Field label="Next due date" htmlFor="sub-renewal">
          <Input id="sub-renewal" type="date" value={nextRenewal} onChange={(e) => setNextRenewal(e.target.value)} />
        </Field>
        <Field label="Category" htmlFor="sub-category">
          <Select id="sub-category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Select category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  )
}
