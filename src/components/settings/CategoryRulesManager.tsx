import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { Button } from '../ui/Button'
import { Input, Select } from '../ui/Field'
import { EmptyState } from '../ui/EmptyState'

export function CategoryRulesManager() {
  const categoryRules = useStore((s) => s.categoryRules)
  const allCategories = useStore((s) => s.categories)
  const categories = allCategories.filter((c) => !c.archived)
  const addCategoryRule = useStore((s) => s.addCategoryRule)
  const removeCategoryRule = useStore((s) => s.removeCategoryRule)

  const [matchText, setMatchText] = useState('')
  const [categoryId, setCategoryId] = useState('')

  function submit() {
    const targetCategory = categoryId || categories[0]?.id
    if (!matchText.trim() || !targetCategory) return
    addCategoryRule(matchText, targetCategory)
    setMatchText('')
  }

  return (
    <div className="flex flex-col gap-3">
      {categoryRules.length === 0 ? (
        <EmptyState
          icon="🏷️"
          title="No rules yet"
          description="Rules auto-categorize transactions by merchant name — useful for CSV imports and quick manual entry."
        />
      ) : (
        <div className="flex flex-col gap-2">
          {categoryRules.map((r) => {
            const cat = categories.find((c) => c.id === r.categoryId)
            return (
              <div key={r.id} className="flex items-center justify-between rounded-lg bg-bg-alt px-3 py-2 text-sm">
                <span className="text-text">
                  If merchant contains <span className="font-medium">"{r.matchText}"</span> → {cat ? `${cat.icon} ${cat.name}` : 'Unknown category'}
                </span>
                <button
                  onClick={() => removeCategoryRule(r.id)}
                  aria-label={`Remove rule for ${r.matchText}`}
                  className="focus-ring rounded-full p-1 text-text-muted hover:bg-surface-hover hover:text-danger"
                >
                  ✕
                </button>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex flex-col gap-2 rounded-xl border border-border p-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="text-xs font-medium text-text-muted" htmlFor="rule-match">
            If merchant contains
          </label>
          <Input id="rule-match" value={matchText} onChange={(e) => setMatchText(e.target.value)} placeholder="starbucks" className="mt-1" />
        </div>
        <div className="flex-1">
          <label className="text-xs font-medium text-text-muted" htmlFor="rule-category">
            Categorize as
          </label>
          <Select id="rule-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1">
            <option value="">Select category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </Select>
        </div>
        <Button size="sm" onClick={submit}>
          Add rule
        </Button>
      </div>
    </div>
  )
}
