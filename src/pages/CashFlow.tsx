import { useMemo, useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import clsx from 'clsx'
import { useStore } from '../store/useStore'
import { computeForecast } from '../lib/forecast'
import { Card, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { formatCurrency, formatDate } from '../lib/format'
import { Field, Input } from '../components/ui/Field'

export function CashFlow() {
  const accounts = useStore((s) => s.accounts)
  const subscriptions = useStore((s) => s.subscriptions)
  const sinkingFunds = useStore((s) => s.sinkingFunds)
  const transactions = useStore((s) => s.transactions)
  const paychecks = useStore((s) => s.paychecks)
  const lowBalanceThreshold = useStore((s) => s.lowBalanceThreshold)
  const setLowBalanceThreshold = useStore((s) => s.setLowBalanceThreshold)
  const dismissedForecastWarnings = useStore((s) => s.dismissedForecastWarnings)
  const dismissForecastWarning = useStore((s) => s.dismissForecastWarning)
  const notifyLowBalance = useStore((s) => s.notifyLowBalance)

  const [horizon, setHorizon] = useState<30 | 60 | 90>(30)

  const forecast = useMemo(
    () =>
      computeForecast(
        { accounts, subscriptions, sinkingFunds, transactions, paychecks, lowBalanceThreshold },
        horizon,
      ),
    [accounts, subscriptions, sinkingFunds, transactions, paychecks, lowBalanceThreshold, horizon],
  )

  const activeWarnings = notifyLowBalance ? forecast.lowBalanceDays.filter((d) => !dismissedForecastWarnings.includes(d.date)) : []

  const today = new Date()
  const endOfMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().slice(0, 10)
  const endOfMonthPoint =
    forecast.points.find((p) => p.date === endOfMonthDate) ?? forecast.points[forecast.points.length - 1]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">Cash Flow Forecast</h1>
          <p className="mt-1 text-sm text-text-muted">
            Projected from your current balance, upcoming paychecks, subscriptions, and typical spend.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-border bg-bg-alt p-1">
          {([30, 60, 90] as const).map((h) => (
            <button
              key={h}
              onClick={() => setHorizon(h)}
              className={clsx(
                'focus-ring rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                horizon === h ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text',
              )}
            >
              {h}d
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-text-muted">Balance today</p>
          <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(forecast.startingBalance)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">
            {endOfMonthPoint.date === endOfMonthDate ? 'Projected end-of-month balance' : `Projected balance by ${formatDate(endOfMonthPoint.date)}`}
          </p>
          <p className={clsx('mt-2 text-2xl font-bold', endOfMonthPoint.balance >= 0 ? 'text-text' : 'text-danger')}>
            {formatCurrency(endOfMonthPoint.balance)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-text-muted">Days below threshold</p>
          <p className={clsx('mt-2 text-2xl font-bold', forecast.lowBalanceDays.length > 0 ? 'text-warning' : 'text-success')}>
            {forecast.lowBalanceDays.length}
          </p>
        </Card>
      </div>

      {activeWarnings.length > 0 && (
        <Card className="border-warning/40 bg-warning/5">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-text">
                {activeWarnings.length} day{activeWarnings.length === 1 ? '' : 's'} projected below your{' '}
                {formatCurrency(lowBalanceThreshold)} threshold
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {activeWarnings.slice(0, 6).map((w) => (
                  <li key={w.date}>
                    <Badge tone="warning">
                      {formatDate(w.date)} · {formatCurrency(w.balance)}
                      <button
                        onClick={() => dismissForecastWarning(w.date)}
                        aria-label={`Dismiss warning for ${w.date}`}
                        className="ml-1 hover:opacity-70"
                      >
                        ✕
                      </button>
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title="Projected balance" subtitle="Shaded band shows the optimistic/pessimistic range" />
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={forecast.points} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(d) => formatDate(d)} stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} minTickGap={30} />
              <YAxis
                stroke="var(--color-text-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v, { compact: true })}
              />
              <RTooltip
                labelFormatter={(d) => formatDate(d as string, { month: 'short', day: 'numeric', year: 'numeric' })}
                formatter={(value, name) => [formatCurrency(Number(value)), String(name)]}
                contentStyle={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 12,
                  color: 'var(--color-text)',
                  fontSize: 12,
                }}
              />
              <ReferenceLine y={lowBalanceThreshold} stroke="var(--color-danger)" strokeDasharray="4 4" label={{ value: 'Threshold', fontSize: 11, fill: 'var(--color-danger)' }} />
              <Area dataKey={(d: { low: number; high: number }) => [d.low, d.high]} name="Confidence range" fill="var(--color-primary)" fillOpacity={0.12} stroke="none" isAnimationActive={false} />
              <Line type="monotone" dataKey="balance" name="Projected balance" stroke="var(--color-primary)" strokeWidth={2.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader title="Forecast settings" />
        <div className="max-w-xs">
          <Field label="Low-balance warning threshold" htmlFor="threshold" hint="We'll flag any projected day below this amount.">
            <Input
              id="threshold"
              type="number"
              min={0}
              step="0.01"
              value={lowBalanceThreshold}
              onChange={(e) => setLowBalanceThreshold(parseFloat(e.target.value) || 0)}
            />
          </Field>
        </div>
      </Card>
    </div>
  )
}
