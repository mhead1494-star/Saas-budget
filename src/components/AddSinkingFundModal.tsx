import { useState, useEffect } from 'react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input } from './ui/Field'
import { useStore } from '../store/useStore'

interface AddSinkingFundModalProps {
  open: boolean
  onClose: () => void
  prefill?: { name: string; targetAmount: number }
}

export function AddSinkingFundModal({ open, onClose, prefill }: AddSinkingFundModalProps) {
  const addSinkingFund = useStore((s) => s.addSinkingFund)
  const [name, setName] = useState(prefill?.name ?? '')
  const [targetAmount, setTargetAmount] = useState(prefill?.targetAmount ?? 1000)
  const [targetDate, setTargetDate] = useState('')
  const [monthlyContribution, setMonthlyContribution] = useState(100)

  useEffect(() => {
    if (open && prefill) {
      setName(prefill.name)
      setTargetAmount(prefill.targetAmount)
    }
  }, [open, prefill])

  function submit() {
    if (!name.trim() || targetAmount <= 0) return
    addSinkingFund({
      name: name.trim(),
      icon: '🎯',
      targetAmount,
      targetDate: targetDate || null,
      monthlyContribution,
    })
    setName('')
    setTargetAmount(1000)
    setTargetDate('')
    setMonthlyContribution(100)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New sinking fund"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Create fund</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Goal name" htmlFor="new-fund-name">
          <Input id="new-fund-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Emergency Fund" />
        </Field>
        <Field label="Target amount" htmlFor="new-fund-target">
          <Input
            id="new-fund-target"
            type="number"
            min={0}
            step="0.01"
            value={targetAmount}
            onChange={(e) => setTargetAmount(parseFloat(e.target.value) || 0)}
          />
        </Field>
        <Field label="Target date (optional)" htmlFor="new-fund-date">
          <Input id="new-fund-date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
        </Field>
        <Field label="Monthly contribution" htmlFor="new-fund-contribution">
          <Input
            id="new-fund-contribution"
            type="number"
            min={0}
            step="0.01"
            value={monthlyContribution}
            onChange={(e) => setMonthlyContribution(parseFloat(e.target.value) || 0)}
          />
        </Field>
      </div>
    </Modal>
  )
}
