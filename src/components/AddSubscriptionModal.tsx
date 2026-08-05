import { useState } from 'react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input, Select } from './ui/Field'
import { useStore } from '../store/useStore'
import { todayISO } from '../lib/format'
import type { BillingCycle } from '../types'

interface AddSubscriptionModalProps {
  open: boolean
  onClose: () => void
}

export function AddSubscriptionModal({ open, onClose }: AddSubscriptionModalProps) {
  const addSubscription = useStore((s) => s.addSubscription)
  const allCategories = useStore((s) => s.categories)
  const categories = allCategories.filter((c) => !c.archived)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState(9.99)
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly')
  const [nextRenewal, setNextRenewal] = useState(todayISO())
  const [category, setCategory] = useState('')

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
      title="Add subscription"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Add subscription</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Name" htmlFor="sub-name">
          <Input id="sub-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Netflix" />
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
        <Field label="Next renewal" htmlFor="sub-renewal">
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
