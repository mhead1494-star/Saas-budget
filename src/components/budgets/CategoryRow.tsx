import { useState } from 'react'
import type { Category } from '../../types'
import { ProgressBar } from '../ui/ProgressBar'
import { formatCurrency } from '../../lib/format'
import { useStore } from '../../store/useStore'

interface CategoryRowProps {
  category: Category
  spent: number
  target: number // effective target for the period being shown (may include rollover)
  periodLabel: string
}

export function CategoryRow({ category, spent, target, periodLabel }: CategoryRowProps) {
  const updateCategory = useStore((s) => s.updateCategory)
  const archiveCategory = useStore((s) => s.archiveCategory)
  const [editing, setEditing] = useState(false)
  const [draftTarget, setDraftTarget] = useState(category.monthlyTarget)

  const pct = target > 0 ? (spent / target) * 100 : 0
  const over = spent > target

  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">
            {category.icon}
          </span>
          <div>
            <p className="text-sm font-medium text-text">{category.name}</p>
            <p className="text-xs text-text-muted">{periodLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <input
              type="checkbox"
              checked={category.rollover}
              onChange={(e) => updateCategory(category.id, { rollover: e.target.checked })}
              className="focus-ring accent-[var(--color-primary)]"
            />
            Rollover
          </label>
          <button
            onClick={() => archiveCategory(category.id)}
            className="focus-ring rounded-lg px-2 py-1 text-xs text-text-muted hover:bg-bg-alt hover:text-danger"
          >
            Archive
          </button>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span className={over ? 'font-medium text-danger' : ''}>{formatCurrency(spent)} spent</span>
          {editing ? (
            <span className="flex items-center gap-1">
              $
              <input
                autoFocus
                type="number"
                min={0}
                step="0.01"
                value={draftTarget}
                onChange={(e) => setDraftTarget(parseFloat(e.target.value) || 0)}
                onBlur={() => {
                  updateCategory(category.id, { monthlyTarget: draftTarget })
                  setEditing(false)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
                className="focus-ring w-20 rounded-lg border border-border bg-surface px-2 py-0.5 text-right"
              />
              target
            </span>
          ) : (
            <button className="focus-ring rounded hover:text-text" onClick={() => setEditing(true)}>
              of {formatCurrency(target)} target ✎
            </button>
          )}
        </div>
        <div className="mt-1.5">
          <ProgressBar value={pct} color={category.color} overBudget={over} />
        </div>
      </div>
    </div>
  )
}
