import { useState } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Field'
import { useStore } from '../../store/useStore'

const ICONS = ['🏷️', '🎁', '🐾', '🧾', '📚', '🚀']

export function AddCategoryForm() {
  const addCategory = useStore((s) => s.addCategory)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [target, setTarget] = useState(100)
  const [icon] = useState(ICONS[Math.floor(Math.random() * ICONS.length)])

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="focus-ring w-full rounded-xl border-2 border-dashed border-border p-4 text-sm text-text-muted hover:bg-bg-alt"
      >
        + Add category
      </button>
    )
  }

  function submit() {
    if (!name.trim()) return
    addCategory({ name: name.trim(), monthlyTarget: target, rollover: false, icon, color: 'var(--color-chart-1)' })
    setName('')
    setTarget(100)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-cat-name">
          Category name
        </label>
        <Input id="new-cat-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Pet Care" className="mt-1" />
      </div>
      <div className="w-32">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-cat-target">
          Monthly target
        </label>
        <Input
          id="new-cat-target"
          type="number"
          min={0}
          step="0.01"
          value={target}
          onChange={(e) => setTarget(parseFloat(e.target.value) || 0)}
          className="mt-1"
        />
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
