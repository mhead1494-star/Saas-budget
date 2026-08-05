import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts'
import { Card, CardHeader } from '../ui/Card'
import { formatCurrency } from '../../lib/format'
import type { MonthTrendPoint } from '../../lib/selectors'

export function TrendChart({ data }: { data: MonthTrendPoint[] }) {
  return (
    <Card>
      <CardHeader title="Income vs. expenses" subtitle="Last 6 months" />
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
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
            <Line type="monotone" dataKey="income" stroke="var(--color-chart-5)" strokeWidth={2.5} dot={false} name="Income" />
            <Line type="monotone" dataKey="expenses" stroke="var(--color-chart-4)" strokeWidth={2.5} dot={false} name="Expenses" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex justify-center gap-4 text-xs text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--color-chart-5)' }} /> Income
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--color-chart-4)' }} /> Expenses
        </span>
      </div>
    </Card>
  )
}
