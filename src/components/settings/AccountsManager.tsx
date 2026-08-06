import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { Button } from '../ui/Button'
import { Input, Select } from '../ui/Field'
import { formatCurrency } from '../../lib/format'
import type { Account, AccountType } from '../../types'

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  checking: 'Checking',
  savings: 'Savings',
  credit: 'Credit',
  investment: 'Investment',
}

function AccountRow({ account }: { account: Account }) {
  const updateAccount = useStore((s) => s.updateAccount)
  const removeAccount = useStore((s) => s.removeAccount)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(account.balance)
  const [editingRate, setEditingRate] = useState(false)
  const [rateDraft, setRateDraft] = useState(account.interestRatePct ?? 0)

  const monthlyInterest = account.type === 'savings' ? (account.balance * (account.interestRatePct ?? 0)) / 100 / 12 : 0

  return (
    <div className="rounded-xl border border-border p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text">{account.name}</p>
          <p className="text-xs text-text-muted">{ACCOUNT_TYPE_LABELS[account.type]}</p>
        </div>
        <div className="flex items-center gap-2">
          {editing ? (
            <input
              autoFocus
              type="number"
              step="0.01"
              value={draft}
              onChange={(e) => setDraft(parseFloat(e.target.value) || 0)}
              onBlur={() => {
                updateAccount(account.id, { balance: draft })
                setEditing(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur()
              }}
              className="focus-ring w-28 rounded-lg border border-border bg-surface px-2 py-1 text-right text-sm"
            />
          ) : (
            <button className="focus-ring rounded text-sm font-semibold text-text hover:text-primary" onClick={() => setEditing(true)}>
              {formatCurrency(account.balance)} ✎
            </button>
          )}
          <button
            onClick={() => removeAccount(account.id)}
            aria-label={`Remove ${account.name}`}
            className="focus-ring rounded-lg px-2 py-1 text-xs text-text-muted hover:bg-bg-alt hover:text-danger"
          >
            Remove
          </button>
        </div>
      </div>

      {account.type === 'savings' && (
        <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-xs text-text-muted">
          <span className="flex items-center gap-1.5">
            Interest rate:
            {editingRate ? (
              <input
                autoFocus
                type="number"
                min={0}
                max={20}
                step="0.01"
                value={rateDraft}
                onChange={(e) => setRateDraft(parseFloat(e.target.value) || 0)}
                onBlur={() => {
                  updateAccount(account.id, { interestRatePct: rateDraft })
                  setEditingRate(false)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
                className="focus-ring w-16 rounded-lg border border-border bg-surface px-1.5 py-0.5 text-right"
              />
            ) : (
              <button className="focus-ring font-medium text-text hover:text-primary" onClick={() => setEditingRate(true)}>
                {(account.interestRatePct ?? 0).toFixed(2)}% ✎
              </button>
            )}
          </span>
          {(account.interestRatePct ?? 0) > 0 && (
            <span>≈ {formatCurrency(monthlyInterest)}/mo in interest</span>
          )}
        </div>
      )}
    </div>
  )
}

function AddAccountForm() {
  const addAccount = useStore((s) => s.addAccount)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState<AccountType>('checking')
  const [balance, setBalance] = useState(0)

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="focus-ring w-full rounded-xl border-2 border-dashed border-border p-3 text-sm text-text-muted hover:bg-bg-alt"
      >
        + Add account
      </button>
    )
  }

  function submit() {
    if (!name.trim()) return
    addAccount({ name: name.trim(), type, balance })
    setName('')
    setType('checking')
    setBalance(0)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-acct-name">
          Account name
        </label>
        <Input id="new-acct-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Joint Savings" className="mt-1" />
      </div>
      <div className="w-36">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-acct-type">
          Type
        </label>
        <Select id="new-acct-type" value={type} onChange={(e) => setType(e.target.value as AccountType)} className="mt-1">
          <option value="checking">Checking</option>
          <option value="savings">Savings</option>
          <option value="credit">Credit</option>
          <option value="investment">Investment</option>
        </Select>
      </div>
      <div className="w-32">
        <label className="text-xs font-medium text-text-muted" htmlFor="new-acct-balance">
          Balance
        </label>
        <Input
          id="new-acct-balance"
          type="number"
          step="0.01"
          value={balance}
          onChange={(e) => setBalance(parseFloat(e.target.value) || 0)}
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

export function AccountsManager() {
  const accounts = useStore((s) => s.accounts)

  return (
    <div className="flex flex-col gap-3">
      {accounts.length === 0 && <p className="text-sm text-text-muted">No accounts yet — add one below.</p>}
      {accounts.map((a) => (
        <AccountRow key={a.id} account={a} />
      ))}
      <AddAccountForm />
    </div>
  )
}
