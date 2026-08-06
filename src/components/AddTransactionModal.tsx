import { useState } from 'react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input, Select } from './ui/Field'
import { useStore } from '../store/useStore'
import { todayISO } from '../lib/format'
import { applyCategoryRules } from '../lib/categoryRules'

interface AddTransactionModalProps {
  open: boolean
  onClose: () => void
}

export function AddTransactionModal({ open, onClose }: AddTransactionModalProps) {
  const allCategories = useStore((s) => s.categories)
  const categories = allCategories.filter((c) => !c.archived)
  const accounts = useStore((s) => s.accounts)
  const addTransaction = useStore((s) => s.addTransaction)
  const categoryRules = useStore((s) => s.categoryRules)

  const [merchant, setMerchant] = useState('')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(todayISO())
  const [isExpense, setIsExpense] = useState(true)

  function reset() {
    setMerchant('')
    setAmount('')
    setCategoryId('')
    setDate(todayISO())
    setIsExpense(true)
  }

  function handleSubmit() {
    const value = parseFloat(amount)
    if (!merchant.trim() || Number.isNaN(value) || value <= 0 || !accounts[0]) return
    addTransaction({
      accountId: accounts[0].id,
      date,
      amount: isExpense ? -value : value,
      category: isExpense ? categoryId || categories[0]?.id || '' : 'income',
      merchant: merchant.trim(),
      isRecurring: false,
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Add transaction"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Add transaction</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={isExpense ? 'primary' : 'secondary'}
            onClick={() => setIsExpense(true)}
            type="button"
          >
            Expense
          </Button>
          <Button
            size="sm"
            variant={!isExpense ? 'primary' : 'secondary'}
            onClick={() => setIsExpense(false)}
            type="button"
          >
            Income
          </Button>
        </div>
        <Field label="Merchant / description" htmlFor="txn-merchant">
          <Input
            id="txn-merchant"
            value={merchant}
            onChange={(e) => {
              const value = e.target.value
              setMerchant(value)
              if (!categoryId) {
                const suggested = applyCategoryRules(value, categoryRules)
                if (suggested) setCategoryId(suggested)
              }
            }}
            placeholder="Trader Joe's"
          />
        </Field>
        <Field label="Amount" htmlFor="txn-amount">
          <Input
            id="txn-amount"
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="42.50"
          />
        </Field>
        {isExpense && (
          <Field label="Category" htmlFor="txn-category">
            <Select id="txn-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <Field label="Date" htmlFor="txn-date">
          <Input id="txn-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>
    </Modal>
  )
}
