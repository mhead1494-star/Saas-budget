import { useState } from 'react'
import clsx from 'clsx'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { THEMES } from '../theme/themes'
import { CURRENCY_LABELS } from '../lib/format'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import { Modal } from '../components/ui/Modal'
import { AccountsManager } from '../components/settings/AccountsManager'
import { CategoryRulesManager } from '../components/settings/CategoryRulesManager'
import { ImportCsvModal } from '../components/ImportCsvModal'
import type { CurrencyCode } from '../types'

const CURRENCIES: CurrencyCode[] = ['USD', 'GBP', 'EUR']

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border p-3">
      <span className="text-sm text-text">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={clsx(
          'focus-ring relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-bg-alt',
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0.5',
          )}
        />
      </button>
    </label>
  )
}

export function Settings() {
  const profile = useStore((s) => s.profile)
  const themeId = useStore((s) => s.themeId)
  const setTheme = useStore((s) => s.setTheme)
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const currency = useStore((s) => s.currency)
  const setCurrency = useStore((s) => s.setCurrency)
  const notifyRenewals = useStore((s) => s.notifyRenewals)
  const setNotifyRenewals = useStore((s) => s.setNotifyRenewals)
  const notifyLowBalance = useStore((s) => s.notifyLowBalance)
  const setNotifyLowBalance = useStore((s) => s.setNotifyLowBalance)
  const lowBalanceThreshold = useStore((s) => s.lowBalanceThreshold)
  const setLowBalanceThreshold = useStore((s) => s.setLowBalanceThreshold)
  const startTutorial = useStore((s) => s.startTutorial)
  const resetAllData = useStore((s) => s.resetAllData)

  const fullState = useStore()
  const accounts = useStore((s) => s.accounts)
  const navigate = useNavigate()
  const [confirmReset, setConfirmReset] = useState(false)
  const [importOpen, setImportOpen] = useState(false)

  function exportData() {
    const blob = new Blob([JSON.stringify(fullState, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'clarity-data.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleReset() {
    resetAllData()
    setConfirmReset(false)
    navigate('/')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Settings</h1>
        <p className="mt-1 text-sm text-text-muted">Manage your account, appearance, and data.</p>
      </div>

      <Card>
        <CardHeader title="Account" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="settings-name">
            <Input id="settings-name" value={profile.name} readOnly />
          </Field>
          <Field label="Pay structure" htmlFor="settings-pay">
            <Input id="settings-pay" value={profile.payStructure === 'salary' ? 'Monthly salary' : `Paycheck (${profile.payFrequency})`} readOnly />
          </Field>
        </div>
      </Card>

      <Card>
        <CardHeader title="Accounts" subtitle="Edit these anytime to match your real balances" />
        <AccountsManager />
      </Card>

      <Card>
        <CardHeader title="Category rules" subtitle="Auto-categorize transactions by merchant name" />
        <CategoryRulesManager />
      </Card>

      <Card>
        <CardHeader title="Appearance" subtitle="Changes apply instantly across the app" />
        <div className="flex flex-col gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-text">Mode</p>
            <div className="flex gap-2">
              {(['light', 'dark'] as const).map((m) => (
                <Button key={m} variant={mode === m ? 'primary' : 'secondary'} size="sm" onClick={() => setMode(m)}>
                  {m === 'light' ? '☀️ Light' : '🌙 Dark'}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-text">Color theme</p>
            <div className="grid grid-cols-3 gap-3 sm:max-w-md">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as typeof themeId)}
                  className={clsx(
                    'focus-ring flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors',
                    themeId === t.id ? 'border-primary bg-accent' : 'border-border bg-surface hover:bg-bg-alt',
                  )}
                >
                  <span className="h-8 w-8 rounded-full" style={{ backgroundColor: t.swatch }} />
                  <span className="text-sm font-medium text-text">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-text">Currency</p>
            <div className="flex flex-wrap gap-2">
              {CURRENCIES.map((c) => (
                <Button key={c} variant={currency === c ? 'primary' : 'secondary'} size="sm" onClick={() => setCurrency(c)}>
                  {CURRENCY_LABELS[c]}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Notifications" />
        <div className="flex flex-col gap-3">
          <Toggle checked={notifyRenewals} onChange={setNotifyRenewals} label="Subscription renewal reminders" />
          <Toggle checked={notifyLowBalance} onChange={setNotifyLowBalance} label="Low-balance cash flow warnings" />
          <div className="max-w-xs">
            <Field label="Low-balance threshold" htmlFor="settings-threshold">
              <Input id="settings-threshold" type="number" min={0} step="0.01" value={lowBalanceThreshold} onChange={(e) => setLowBalanceThreshold(parseFloat(e.target.value) || 0)} />
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Help" />
        <Button variant="secondary" onClick={startTutorial}>
          Take the tour again
        </Button>
      </Card>

      <Card>
        <CardHeader title="Data management" subtitle="Clarity stores your data locally in this browser" />
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setImportOpen(true)} disabled={accounts.length === 0}>
            Import transactions (CSV)
          </Button>
          <Button variant="secondary" onClick={exportData}>
            Export data as JSON
          </Button>
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            Reset all data
          </Button>
        </div>
      </Card>

      <ImportCsvModal open={importOpen} onClose={() => setImportOpen(false)} />

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all data?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset}>
              Reset everything
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-muted">
          This permanently clears your accounts, transactions, budgets, sinking funds, and subscriptions, and sends you
          back through onboarding. This can't be undone.
        </p>
      </Modal>
    </div>
  )
}
