import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Field, Input } from '../ui/Field'

export function StartSavingsSprintModal({
  open,
  onClose,
  onStart,
  suggestedTarget,
}: {
  open: boolean
  onClose: () => void
  onStart: (targetAmount: number) => void
  suggestedTarget: number
}) {
  const [amount, setAmount] = useState(String(suggestedTarget))

  function submit() {
    const value = parseFloat(amount)
    if (Number.isNaN(value) || value <= 0) return
    onStart(value)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="30-Day Savings Sprint"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Start sprint</Button>
        </>
      }
    >
      <Field label="Savings target for the next 30 days" htmlFor="sprint-target" hint="Net income minus spending needs to reach this by the end of the sprint.">
        <Input id="sprint-target" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </Field>
    </Modal>
  )
}
