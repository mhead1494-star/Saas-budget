import { useState } from 'react'
import type { Debt } from '../../types'
import { useStore } from '../../store/useStore'
import { formatCurrency } from '../../lib/format'

export function DebtRow({ debt }: { debt: Debt }) {
  const updateDebt = useStore((s) => s.updateDebt)
  const removeDebt = useStore((s) => s.removeDebt)
  const [editing, setEditing] = useState<null | 'balance' | 'ratePct' | 'minPayment' | 'dueDay'>(null)
  const [draft, setDraft] = useState(0)

  function startEdit(field: 'balance' | 'ratePct' | 'minPayment' | 'dueDay', value: number) {
    setDraft(value)
    setEditing(field)
  }

  function commit() {
    if (editing) updateDebt(debt.id, { [editing]: draft })
    setEditing(null)
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
      <p className="min-w-0 flex-1 truncate text-sm font-medium text-text">{debt.name}</p>

      <div className="flex items-center gap-4 text-sm">
        <EditableStat
          label="Balance"
          value={debt.balance}
          display={formatCurrency(debt.balance)}
          editing={editing === 'balance'}
          draft={draft}
          onStart={() => startEdit('balance', debt.balance)}
          onChange={setDraft}
          onCommit={commit}
        />
        <EditableStat
          label="Rate"
          value={debt.ratePct}
          display={`${debt.ratePct}%`}
          editing={editing === 'ratePct'}
          draft={draft}
          step={0.1}
          onStart={() => startEdit('ratePct', debt.ratePct)}
          onChange={setDraft}
          onCommit={commit}
        />
        <EditableStat
          label="Min payment"
          value={debt.minPayment}
          display={formatCurrency(debt.minPayment)}
          editing={editing === 'minPayment'}
          draft={draft}
          onStart={() => startEdit('minPayment', debt.minPayment)}
          onChange={setDraft}
          onCommit={commit}
        />
        <EditableStat
          label="Due day"
          value={debt.dueDay ?? 1}
          display={debt.dueDay ? `Day ${debt.dueDay}` : 'Not set'}
          editing={editing === 'dueDay'}
          draft={draft}
          step={1}
          onStart={() => startEdit('dueDay', debt.dueDay ?? 1)}
          onChange={setDraft}
          onCommit={commit}
        />
      </div>

      <button
        onClick={() => removeDebt(debt.id)}
        aria-label={`Remove ${debt.name}`}
        className="focus-ring rounded-lg px-2 py-1 text-xs text-text-muted hover:bg-bg-alt hover:text-danger"
      >
        Remove
      </button>
    </div>
  )
}

function EditableStat({
  label,
  display,
  editing,
  draft,
  step = 0.01,
  onStart,
  onChange,
  onCommit,
}: {
  label: string
  value: number
  display: string
  editing: boolean
  draft: number
  step?: number
  onStart: () => void
  onChange: (v: number) => void
  onCommit: () => void
}) {
  return (
    <div className="flex flex-col items-end">
      <span className="text-[10px] uppercase tracking-wide text-text-muted">{label}</span>
      {editing ? (
        <input
          autoFocus
          type="number"
          min={0}
          step={step}
          value={draft}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          onBlur={onCommit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          className="focus-ring w-20 rounded-lg border border-border bg-surface px-2 py-0.5 text-right text-sm"
        />
      ) : (
        <button className="focus-ring font-medium text-text hover:text-primary" onClick={onStart}>
          {display}
        </button>
      )}
    </div>
  )
}
