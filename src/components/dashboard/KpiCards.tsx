import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'
import { formatCurrency, formatPercent } from '../../lib/format'
import clsx from 'clsx'

interface KpiCardsProps {
  totalBalance: number
  monthlyIncome: number
  monthlySpent: number
  netCashFlow: number
  healthScoreSlot: React.ReactNode
}

export function KpiCards({ totalBalance, monthlyIncome, monthlySpent, netCashFlow, healthScoreSlot }: KpiCardsProps) {
  const spentPct = monthlyIncome > 0 ? (monthlySpent / monthlyIncome) * 100 : 0

  return (
    <div data-tour="kpi-cards" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <p className="text-xs font-medium text-text-muted">Total Balance</p>
        <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(totalBalance)}</p>
        <p className="mt-1 text-xs text-text-muted">Across all accounts</p>
      </Card>

      <Card>
        <p className="text-xs font-medium text-text-muted">Income vs. Spent</p>
        <p className="mt-2 text-2xl font-bold text-text">{formatCurrency(monthlySpent)}</p>
        <p className="text-xs text-text-muted">of {formatCurrency(monthlyIncome)} this month</p>
        <div className="mt-3">
          <ProgressBar value={spentPct} overBudget={spentPct > 100} />
        </div>
        <p className="mt-1 text-xs text-text-muted">{formatPercent(spentPct)} spent</p>
      </Card>

      <Card>
        <p className="text-xs font-medium text-text-muted">Net Cash Flow</p>
        <p
          className={clsx(
            'mt-2 text-2xl font-bold',
            netCashFlow >= 0 ? 'text-success' : 'text-danger',
          )}
        >
          {netCashFlow >= 0 ? '+' : '-'}
          {formatCurrency(Math.abs(netCashFlow))}
        </p>
        <p className="mt-1 text-xs text-text-muted">This month so far</p>
      </Card>

      {healthScoreSlot}
    </div>
  )
}
