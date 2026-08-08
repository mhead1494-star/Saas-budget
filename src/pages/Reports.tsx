import { useMemo, useState } from 'react'
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import clsx from 'clsx'
import { useStore } from '../store/useStore'
import type { Category, Transaction } from '../types'
import { Card, CardHeader } from '../components/ui/Card'
import { Select } from '../components/ui/Field'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { SpendingDonut } from '../components/dashboard/SpendingDonut'
import { formatCurrency, formatPercent, todayISO } from '../lib/format'
import {
  availableMonths,
  availableYears,
  categoryBreakdown,
  monthIncome,
  monthKey,
  monthSpend,
  yearCategoryBreakdown,
  yearIncome,
  yearSpend,
} from '../lib/selectors'
import { computeHabitSpend, habitComparison } from '../lib/lifestyleInsights'

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}

function ChangeBadge({ pct, positiveIsGood }: { pct: number | null; positiveIsGood: boolean }) {
  if (pct === null) return <span className="text-xs text-text-muted">No prior data</span>
  const good = positiveIsGood ? pct >= 0 : pct <= 0
  return (
    <span className={clsx('text-xs font-medium', good ? 'text-success' : 'text-danger')}>
      {pct >= 0 ? '+' : ''}
      {formatPercent(pct, 1)} vs. prior period
    </span>
  )
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function Reports() {
  const transactions = useStore((s) => s.transactions)
  const categories = useStore((s) => s.categories)

  const [view, setView] = useState<'monthly' | 'yearly' | 'lifestyle'>('monthly')
  const months = useMemo(() => availableMonths(transactions), [transactions])
  const years = useMemo(() => availableYears(transactions), [transactions])

  const [selectedMonth, setSelectedMonth] = useState(() => monthKey(todayISO()))
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear())

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-text">Reports</h1>
        <EmptyState icon="📋" title="Nothing to report yet" description="Add some transactions and check back here." />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">Reports</h1>
          <p className="mt-1 text-sm text-text-muted">Look back at any month or year on record.</p>
        </div>
        <div className="inline-flex rounded-xl border border-border bg-bg-alt p-1">
          {(['monthly', 'yearly', 'lifestyle'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={clsx(
                'focus-ring rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors',
                view === v ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text',
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === 'monthly' && (
        <MonthlyReport
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          months={months}
          transactions={transactions}
          categories={categories}
        />
      )}
      {view === 'yearly' && (
        <YearlyReport
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          years={years}
          transactions={transactions}
          categories={categories}
        />
      )}
      {view === 'lifestyle' && <LifestyleReport transactions={transactions} categories={categories} />}
    </div>
  )
}

function MonthlyReport({
  selectedMonth,
  setSelectedMonth,
  months,
  transactions,
  categories,
}: {
  selectedMonth: string
  setSelectedMonth: (k: string) => void
  months: ReturnType<typeof availableMonths>
  transactions: Transaction[]
  categories: Category[]
}) {
  const [year, monthIndex] = selectedMonth.split('-').map(Number)
  const prevDate = new Date(year, monthIndex - 1, 1)
  const prevKey = `${prevDate.getFullYear()}-${prevDate.getMonth()}`

  const income = monthIncome(transactions, selectedMonth)
  const expenses = monthSpend(transactions, selectedMonth)
  const prevIncome = monthIncome(transactions, prevKey)
  const prevExpenses = monthSpend(transactions, prevKey)
  const donutData = categoryBreakdown(categories, transactions, selectedMonth)
  const selectedMonthLabel = months.find((m) => m.key === selectedMonth)?.label ?? selectedMonth

  const totalBudgetTarget = categories.filter((c) => !c.archived).reduce((s, c) => s + c.monthlyTarget, 0)
  const budgetDelta = totalBudgetTarget - expenses

  function exportMonth() {
    const rows = [['Date', 'Merchant', 'Category', 'Amount']]
    transactions
      .filter((t) => monthKey(t.date) === selectedMonth)
      .forEach((t) => {
        const cat = categories.find((c) => c.id === t.category)
        rows.push([t.date, t.merchant, cat?.name ?? t.category, t.amount.toFixed(2)])
      })
    downloadCsv(`clarity-${selectedMonth}.csv`, rows)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-xs flex-1">
          <Select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </Select>
        </div>
        <Button variant="secondary" size="sm" onClick={exportMonth}>
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs font-medium text-text-muted">Income</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(income)}</p>
          <div className="mt-1">
            <ChangeBadge pct={pctChange(income, prevIncome)} positiveIsGood />
          </div>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Expenses</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(expenses)}</p>
          <div className="mt-1">
            <ChangeBadge pct={pctChange(expenses, prevExpenses)} positiveIsGood={false} />
          </div>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Net saved</p>
          <p className={clsx('mt-2 text-2xl font-bold', income - expenses >= 0 ? 'text-success' : 'text-danger')}>
            {formatCurrency(income - expenses)}
          </p>
        </Card>
        {totalBudgetTarget > 0 && (
          <Card>
            <p className="text-xs font-medium text-text-muted">vs. Budget ({formatCurrency(totalBudgetTarget)})</p>
            <p className={clsx('mt-2 text-2xl font-bold', budgetDelta >= 0 ? 'text-success' : 'text-danger')}>
              {budgetDelta >= 0 ? formatCurrency(budgetDelta) + ' under' : formatCurrency(Math.abs(budgetDelta)) + ' over'}
            </p>
          </Card>
        )}
      </div>

      <SpendingDonut data={donutData} subtitle={selectedMonthLabel} />
    </div>
  )
}

function YearlyReport({
  selectedYear,
  setSelectedYear,
  years,
  transactions,
  categories,
}: {
  selectedYear: number
  setSelectedYear: (y: number) => void
  years: number[]
  transactions: Transaction[]
  categories: Category[]
}) {
  const income = yearIncome(transactions, selectedYear)
  const expenses = yearSpend(transactions, selectedYear)
  const prevIncome = yearIncome(transactions, selectedYear - 1)
  const prevExpenses = yearSpend(transactions, selectedYear - 1)
  const hasPrevYear = years.includes(selectedYear - 1)
  const donutData = yearCategoryBreakdown(categories, transactions, selectedYear)

  const monthlyBreakdown = useMemo(() => {
    return Array.from({ length: 12 }, (_, m) => {
      const key = `${selectedYear}-${m}`
      const label = new Date(selectedYear, m, 1).toLocaleDateString('en-US', { month: 'short' })
      return { key, label, income: monthIncome(transactions, key), expenses: monthSpend(transactions, key) }
    }).filter((p) => p.income > 0 || p.expenses > 0)
  }, [transactions, selectedYear])

  function exportYear() {
    const rows = [['Date', 'Merchant', 'Category', 'Amount']]
    transactions
      .filter((t) => t.date.startsWith(String(selectedYear)))
      .forEach((t) => {
        const cat = categories.find((c) => c.id === t.category)
        rows.push([t.date, t.merchant, cat?.name ?? t.category, t.amount.toFixed(2)])
      })
    downloadCsv(`clarity-${selectedYear}.csv`, rows)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-xs flex-1">
          <Select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </div>
        <Button variant="secondary" size="sm" onClick={exportYear}>
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-text-muted">Total income</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(income)}</p>
          {hasPrevYear && (
            <div className="mt-1">
              <ChangeBadge pct={pctChange(income, prevIncome)} positiveIsGood />
            </div>
          )}
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Total expenses</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(expenses)}</p>
          {hasPrevYear && (
            <div className="mt-1">
              <ChangeBadge pct={pctChange(expenses, prevExpenses)} positiveIsGood={false} />
            </div>
          )}
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Net saved</p>
          <p className={clsx('mt-2 text-2xl font-bold', income - expenses >= 0 ? 'text-success' : 'text-danger')}>
            {formatCurrency(income - expenses)}
          </p>
        </Card>
      </div>

      <Card>
        <CardHeader title="Income vs. expenses by month" />
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlyBreakdown} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="label" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="var(--color-text-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v, { compact: true })}
              />
              <RTooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 12,
                  color: 'var(--color-text)',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="expenses" fill="var(--color-chart-4)" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="income" stroke="var(--color-chart-5)" strokeWidth={2.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <SpendingDonut data={donutData} subtitle={String(selectedYear)} />
    </div>
  )
}

function LifestyleReport({ transactions, categories }: { transactions: Transaction[]; categories: Category[] }) {
  const year = new Date().getFullYear()
  const habits = useMemo(() => computeHabitSpend(categories, transactions, year), [categories, transactions, year])

  if (habits.length === 0) {
    return (
      <EmptyState
        icon="☕"
        title="No discretionary habits detected yet"
        description="Once you have a few months of spending, Clarity will surface your top recurring habits here."
      />
    )
  }

  const top = habits.slice(0, 6)

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader title="Your top habits this year" subtitle="Ranked by total spend at each merchant" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((h) => {
            const comparison = habitComparison(h.totalThisYear)
            return (
              <div key={h.merchant} className="rounded-xl border border-border p-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{h.categoryIcon}</span>
                  <div>
                    <p className="text-sm font-semibold text-text">{h.merchant}</p>
                    <p className="text-xs text-text-muted">{h.categoryName}</p>
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold text-text">{formatCurrency(h.totalThisYear)}</p>
                <p className="text-xs text-text-muted">this year · {h.txnCount} purchases</p>
                {comparison && <p className="mt-2 text-xs text-primary">{comparison}</p>}
              </div>
            )
          })}
        </div>
      </Card>

      <Card>
        <CardHeader title="All-time by merchant" subtitle="Every recurring habit Clarity has tracked" />
        <div className="flex flex-col gap-2">
          {habits.map((h) => (
            <div key={h.merchant} className="flex items-center justify-between rounded-lg bg-bg-alt px-3 py-2 text-sm">
              <span className="flex items-center gap-2 text-text">
                {h.categoryIcon} {h.merchant}
              </span>
              <span className="text-text-muted">{formatCurrency(h.totalAllTime)} all-time</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
