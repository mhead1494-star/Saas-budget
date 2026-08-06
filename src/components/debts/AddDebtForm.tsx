import { useState } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Field'
import { useStore } from '../../store/useStore'

export function AddDebtForm() {
  const addDebt = useStore((s) => s.addDebt)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [balance, setBalance] = useState(1000)
  const [ratePct, setRatePct] = useState(18)
  const [minPayment, setMinPayment] = useState(50)
  const [dueDay, setDueDay] = useState(1)

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="focus-ring w-full rounded-xl border-2 border-dashed border-border p-4 text-sm text-text-muted hover:bg-bg-alt"
      >
        + Add debt
      </button>
    )
  }

  function submit() {
    if (!name.trim() || balance <= 0) return
    addDebt({ name: name.trim(), balance, ratePct, minPayment, dueDay })
    setName('')
    setBalance(1000)
    setRatePct(18)
    setMinPayment(50)
    setDueDay(1)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-end sm:flex-wrap">
      <div className="flex-1 min-w-[140px]">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-debt-name">
          Name
        </label>
        <Input id="new-debt-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Credit Card" className="mt-1" />
      </div>
      <div className="w-28">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-debt-balance">
          Balance
        </label>
        <Input id="new-debt-balance" type="number" min={0} step="0.01" value={balance} onChange={(e) => setBalance(parseFloat(e.target.value) || 0)} className="mt-1" />
      </div>
      <div className="w-24">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-debt-rate">
          Rate %
        </label>
        <Input id="new-debt-rate" type="number" min={0} max={100} step={0.1} value={ratePct} onChange={(e) => setRatePct(parseFloat(e.target.value) || 0)} className="mt-1" />
      </div>
      <div className="w-28">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-debt-min">
          Min payment
        </label>
        <Input id="new-debt-min" type="number" min={0} step="0.01" value={minPayment} onChange={(e) => setMinPayment(parseFloat(e.target.value) || 0)} className="mt-1" />
      </div>
      <div className="w-24">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-debt-due">
          Due day
        </label>
        <Input id="new-debt-due" type="number" min={1} max={31} value={dueDay} onChange={(e) => setDueDay(parseInt(e.target.value, 10) || 1)} className="mt-1" />
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button onClick={submit}>Add</Button>
      </div>
    </div>
  )
}
