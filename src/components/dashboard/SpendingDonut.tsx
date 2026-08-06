import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RTooltip } from 'recharts'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { formatCurrency } from '../../lib/format'
import type { CategorySpendSlice } from '../../lib/selectors'

export function SpendingDonut({ data, subtitle = 'Current month' }: { data: CategorySpendSlice[]; subtitle?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <Card>
      <CardHeader title="Spending by category" subtitle={subtitle} />
      {data.length === 0 ? (
        <EmptyState icon="🥧" title="No spending yet this month" description="Add a transaction to see your category breakdown." />
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="h-56 w-56 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="95%" paddingAngle={2} strokeWidth={0}>
                  {data.map((slice) => (
                    <Cell key={slice.categoryId} fill={slice.color} />
                  ))}
                </Pie>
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
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="flex w-full flex-col gap-2">
            {data.slice(0, 6).map((slice) => (
              <li key={slice.categoryId} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-text">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                  {slice.icon} {slice.name}
                </span>
                <span className="text-text-muted">
                  {formatCurrency(slice.value)}
                  <span className="ml-1 text-xs">({Math.round((slice.value / total) * 100)}%)</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
