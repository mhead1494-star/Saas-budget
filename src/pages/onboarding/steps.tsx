import clsx from 'clsx'
import type { WizardBill, WizardState } from './wizardState'
import { Field, Input, Select } from '../../components/ui/Field'
import { Card } from '../../components/ui/Card'
import { STARTER_CATEGORIES, SINKING_FUND_SUGGESTIONS, BILL_SUGGESTIONS } from '../../data/mockData'
import { formatCurrency, CURRENCY_SYMBOLS, CURRENCY_LABELS } from '../../lib/format'
import { THEMES } from '../../theme/themes'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import type { CurrencyCode } from '../../types'

interface StepProps {
  state: WizardState
  update: (patch: Partial<WizardState>) => void
}

export function WelcomeStepContent({ state, update }: StepProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl bg-accent p-6 text-center">
        <p className="text-4xl">👋</p>
        <p className="mt-2 text-sm text-text">
          Clarity gets you from a blank slate to a fully populated, personalized dashboard in under 5 minutes.
        </p>
      </div>
      <Field label="What should we call you?" htmlFor="onboarding-name" hint="Optional — used to personalize your dashboard.">
        <Input
          id="onboarding-name"
          value={state.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="Alex"
        />
      </Field>
    </div>
  )
}

export function PayStructureStepContent({ state, update }: StepProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        {(['salary', 'paycheck'] as const).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => update({ payStructure: opt })}
            className={clsx(
              'focus-ring rounded-xl border-2 p-4 text-left transition-colors',
              state.payStructure === opt ? 'border-primary bg-accent' : 'border-border bg-surface hover:bg-bg-alt',
            )}
          >
            <p className="text-sm font-semibold text-text">{opt === 'salary' ? 'Monthly salary' : 'Paycheck-based'}</p>
            <p className="mt-1 text-xs text-text-muted">
              {opt === 'salary' ? 'A fixed amount once a month.' : 'Weekly, biweekly, or semi-monthly pay.'}
            </p>
          </button>
        ))}
      </div>

      <Field label={state.payStructure === 'salary' ? 'Monthly income' : 'Income per paycheck'} htmlFor="income-amount">
        <Input
          id="income-amount"
          type="number"
          min={0}
          step="0.01"
          value={state.incomeAmount}
          onChange={(e) => update({ incomeAmount: parseFloat(e.target.value) || 0 })}
        />
      </Field>

      {state.payStructure === 'paycheck' && (
        <Field label="Pay frequency" htmlFor="pay-frequency">
          <Select
            id="pay-frequency"
            value={state.payFrequency}
            onChange={(e) => update({ payFrequency: e.target.value as WizardState['payFrequency'] })}
          >
            <option value="weekly">Weekly</option>
            <option value="biweekly">Biweekly</option>
            <option value="semi-monthly">Semi-monthly</option>
          </Select>
        </Field>
      )}

      <Field label="Next pay date" htmlFor="next-pay-date">
        <Input
          id="next-pay-date"
          type="date"
          value={state.nextPayDate}
          onChange={(e) => update({ nextPayDate: e.target.value })}
        />
      </Field>
    </div>
  )
}

const CURRENCIES: CurrencyCode[] = ['USD', 'GBP', 'EUR']

export function AccountsStepContent({ state, update }: StepProps) {
  const symbol = CURRENCY_SYMBOLS[state.currency]
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-sm font-medium text-text">Currency</p>
        <div className="flex gap-2">
          {CURRENCIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => update({ currency: c })}
              className={clsx(
                'focus-ring rounded-xl border-2 px-4 py-2 text-sm font-medium transition-colors',
                state.currency === c ? 'border-primary bg-accent text-primary' : 'border-border bg-surface text-text hover:bg-bg-alt',
              )}
            >
              {CURRENCY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-text-muted">
        Enter what you actually have today — this becomes your real starting balance. Nothing here is guessed.
      </p>
      <Field label="Checking account balance" htmlFor="checking-balance" hint="Your everyday spending account.">
        <div className="flex items-center gap-2">
          <span className="text-sm text-text-muted">{symbol}</span>
          <Input
            id="checking-balance"
            type="number"
            min={0}
            step="0.01"
            value={state.checkingBalance}
            onChange={(e) => update({ checkingBalance: parseFloat(e.target.value) || 0 })}
          />
        </div>
      </Field>
      <Field label="Savings balance (optional)" htmlFor="savings-balance" hint="Leave at 0 if you don't have a separate savings account yet.">
        <div className="flex items-center gap-2">
          <span className="text-sm text-text-muted">{symbol}</span>
          <Input
            id="savings-balance"
            type="number"
            min={0}
            step="0.01"
            value={state.savingsBalance}
            onChange={(e) => update({ savingsBalance: parseFloat(e.target.value) || 0 })}
          />
        </div>
      </Field>
      <Card padded className="bg-accent/40">
        <p className="text-sm font-medium text-text">
          Total starting balance: {symbol}
          {(state.checkingBalance + state.savingsBalance).toLocaleString()}
        </p>
      </Card>
    </div>
  )
}

export function CategoriesStepContent({ state, update }: StepProps) {
  const symbol = CURRENCY_SYMBOLS[state.currency]
  const selectedNames = new Set(state.selectedCategories.map((c) => c.name))

  function toggle(name: string) {
    const cat = STARTER_CATEGORIES.find((c) => c.name === name)!
    if (selectedNames.has(name)) {
      update({ selectedCategories: state.selectedCategories.filter((c) => c.name !== name) })
    } else {
      update({ selectedCategories: [...state.selectedCategories, cat] })
    }
  }

  function updateTarget(name: string, value: number) {
    update({
      selectedCategories: state.selectedCategories.map((c) => (c.name === name ? { ...c, monthlyTarget: value } : c)),
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="mb-2 text-xs text-text-muted">
        We pre-filled common categories with typical monthly targets. Uncheck any you don't need, or adjust the amount.
      </p>
      {STARTER_CATEGORIES.map((c) => {
        const selected = selectedNames.has(c.name)
        const current = state.selectedCategories.find((x) => x.name === c.name)
        return (
          <div
            key={c.name}
            className={clsx(
              'flex items-center gap-3 rounded-xl border p-3 transition-colors',
              selected ? 'border-border bg-surface' : 'border-border bg-bg-alt/50 opacity-60',
            )}
          >
            <input
              type="checkbox"
              checked={selected}
              onChange={() => toggle(c.name)}
              className="focus-ring h-4 w-4 accent-[var(--color-primary)]"
              aria-label={`Include ${c.name}`}
            />
            <span className="text-lg" aria-hidden="true">{c.icon}</span>
            <span className="flex-1 text-sm font-medium text-text">{c.name}</span>
            <div className="flex items-center gap-1 text-sm text-text-muted">
              {symbol}
              <input
                type="number"
                min={0}
                step="0.01"
                disabled={!selected}
                value={current?.monthlyTarget ?? c.monthlyTarget}
                onChange={(e) => updateTarget(c.name, parseFloat(e.target.value) || 0)}
                className="focus-ring w-20 rounded-lg border border-border bg-surface px-2 py-1 text-right text-sm disabled:opacity-50"
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function SinkingFundStepContent({ state, update }: StepProps) {
  const [custom, setCustom] = useState(false)
  const active = state.sinkingFund

  function pick(name: string, icon: string, targetAmount: number) {
    update({ sinkingFund: { name, icon, targetAmount, targetDate: active?.targetDate ?? null } })
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-text-muted">
        Optional — create your first savings goal now, or skip and add one later from the Sinking Funds page.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {SINKING_FUND_SUGGESTIONS.map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => {
              setCustom(false)
              pick(s.name, s.icon, s.targetAmount)
            }}
            className={clsx(
              'focus-ring rounded-xl border-2 p-3 text-left transition-colors',
              active?.name === s.name && !custom ? 'border-primary bg-accent' : 'border-border bg-surface hover:bg-bg-alt',
            )}
          >
            <span className="text-xl">{s.icon}</span>
            <p className="mt-1 text-sm font-medium text-text">{s.name}</p>
            <p className="text-xs text-text-muted">{formatCurrency(s.targetAmount)} goal</p>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          setCustom(true)
          update({ sinkingFund: { name: '', icon: '💡', targetAmount: 1000, targetDate: null } })
        }}
        className={clsx(
          'focus-ring rounded-xl border-2 border-dashed p-3 text-left text-sm text-text-muted transition-colors hover:bg-bg-alt',
          custom ? 'border-primary' : 'border-border',
        )}
      >
        + Create a custom goal
      </button>

      {active && (
        <Card className="animate-fade-in">
          <div className="grid grid-cols-2 gap-3">
            {custom && (
              <Field label="Goal name" htmlFor="fund-name">
                <Input id="fund-name" value={active.name} onChange={(e) => update({ sinkingFund: { ...active, name: e.target.value } })} />
              </Field>
            )}
            <Field label="Target amount" htmlFor="fund-target">
              <Input
                id="fund-target"
                type="number"
                min={0}
                step="0.01"
                value={active.targetAmount}
                onChange={(e) => update({ sinkingFund: { ...active, targetAmount: parseFloat(e.target.value) || 0 } })}
              />
            </Field>
            <Field label="Target date (optional)" htmlFor="fund-date">
              <Input
                id="fund-date"
                type="date"
                value={active.targetDate ?? ''}
                onChange={(e) => update({ sinkingFund: { ...active, targetDate: e.target.value || null } })}
              />
            </Field>
          </div>
        </Card>
      )}
    </div>
  )
}

export function BillsStepContent({ state, update }: StepProps) {
  const bills = state.subscriptions
  const selectedNames = new Set(bills.map((b) => b.name))
  const categoryNames = state.selectedCategories.map((c) => c.name)

  function addSuggestion(s: (typeof BILL_SUGGESTIONS)[number]) {
    update({ subscriptions: [...bills, { ...s, dueDay: 1, paidThisMonth: false }] })
  }

  function addCustom() {
    update({
      subscriptions: [
        ...bills,
        { name: '', amount: 50, billingCycle: 'monthly', category: categoryNames[0] ?? '', dueDay: 1, paidThisMonth: false },
      ],
    })
  }

  function updateBill(index: number, patch: Partial<WizardBill>) {
    update({ subscriptions: bills.map((b, i) => (i === index ? { ...b, ...patch } : b)) })
  }

  function removeBill(index: number) {
    update({ subscriptions: bills.filter((_, i) => i !== index) })
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-text-muted">
        Add the bills you pay every month — rent, utilities, subscriptions. Tell us the due day and whether you've already paid it
        this month, so your dashboard and calendar start accurate.
      </p>

      <div className="flex flex-wrap gap-1.5">
        {BILL_SUGGESTIONS.filter((s) => !selectedNames.has(s.name)).map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => addSuggestion(s)}
            className="focus-ring rounded-full border border-border bg-bg-alt px-2.5 py-1 text-xs text-text-muted hover:bg-surface-hover"
          >
            + {s.name}
          </button>
        ))}
        <button
          type="button"
          onClick={addCustom}
          className="focus-ring rounded-full border border-dashed border-border px-2.5 py-1 text-xs text-text-muted hover:bg-bg-alt"
        >
          + Custom bill
        </button>
      </div>

      {bills.length === 0 ? (
        <p className="text-sm text-text-muted">No bills added yet — pick a suggestion above or add a custom one.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {bills.map((b, i) => (
            <div key={i} className="rounded-xl border border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <input
                  value={b.name}
                  onChange={(e) => updateBill(i, { name: e.target.value })}
                  placeholder="Bill name"
                  className="focus-ring w-full rounded-lg border-0 bg-transparent text-sm font-medium text-text"
                  aria-label="Bill name"
                />
                <button
                  onClick={() => removeBill(i)}
                  aria-label={`Remove ${b.name || 'bill'}`}
                  className="focus-ring shrink-0 rounded-full p-1 text-text-muted hover:bg-bg-alt hover:text-danger"
                >
                  ✕
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <label className="flex flex-col gap-1 text-text-muted">
                  Amount
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={b.amount}
                    onChange={(e) => updateBill(i, { amount: parseFloat(e.target.value) || 0 })}
                    className="focus-ring rounded-lg border border-border bg-surface px-2 py-1"
                  />
                </label>
                <label className="flex flex-col gap-1 text-text-muted">
                  Category
                  <select
                    value={b.category}
                    onChange={(e) => updateBill(i, { category: e.target.value })}
                    className="focus-ring rounded-lg border border-border bg-surface px-2 py-1"
                  >
                    {categoryNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-text-muted">
                  Due day
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={b.dueDay}
                    onChange={(e) => updateBill(i, { dueDay: parseInt(e.target.value, 10) || 1 })}
                    className="focus-ring rounded-lg border border-border bg-surface px-2 py-1"
                  />
                </label>
                <label className="flex items-center gap-1.5 self-end pb-1 text-text-muted">
                  <input
                    type="checkbox"
                    checked={b.paidThisMonth}
                    onChange={(e) => updateBill(i, { paidThisMonth: e.target.checked })}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  Paid already
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function ThemeStepContent({ state, update }: StepProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-sm font-medium text-text">Appearance</p>
        <div className="flex gap-3">
          {(['light', 'dark'] as const).map((m) => (
            <Button key={m} variant={state.mode === m ? 'primary' : 'secondary'} onClick={() => update({ mode: m })}>
              {m === 'light' ? '☀️ Light' : '🌙 Dark'}
            </Button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-text">Color theme</p>
        <div className="grid grid-cols-3 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => update({ themeId: t.id as WizardState['themeId'] })}
              className={clsx(
                'focus-ring flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors',
                state.themeId === t.id ? 'border-primary bg-accent' : 'border-border bg-surface hover:bg-bg-alt',
              )}
            >
              <span className="h-8 w-8 rounded-full" style={{ backgroundColor: t.swatch }} />
              <span className="text-sm font-medium text-text">{t.label}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-text-muted">You can change this anytime from Settings.</p>
    </div>
  )
}
