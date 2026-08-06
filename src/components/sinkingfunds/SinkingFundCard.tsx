import { useState } from 'react'
import type { SinkingFund } from '../../types'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { formatCurrency, formatDate } from '../../lib/format'
import { useStore } from '../../store/useStore'
import { calcSinkingFundPace } from '../../lib/sinkingFunds'

export function SinkingFundCard({ fund }: { fund: SinkingFund }) {
  const contributeSinkingFund = useStore((s) => s.contributeSinkingFund)
  const setSinkingFundStatus = useStore((s) => s.setSinkingFundStatus)
  const [amount, setAmount] = useState(50)

  const pct = fund.targetAmount > 0 ? (fund.currentAmount / fund.targetAmount) * 100 : 0
  const remaining = Math.max(0, fund.targetAmount - fund.currentAmount)
  const pace = calcSinkingFundPace(fund)

  return (
    <Card className={fund.status === 'paused' ? 'opacity-70' : undefined}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{fund.icon}</span>
          <div>
            <p className="text-sm font-semibold text-text">{fund.name}</p>
            {fund.targetDate && <p className="text-xs text-text-muted">Target: {formatDate(fund.targetDate, { month: 'long', day: 'numeric', year: 'numeric' })}</p>}
          </div>
        </div>
        {fund.status === 'completed' && <Badge tone="success">Complete</Badge>}
        {fund.status === 'paused' && <Badge tone="neutral">Paused</Badge>}
        {fund.status === 'active' && <Badge tone="info">Active</Badge>}
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-lg font-bold text-text">{formatCurrency(fund.currentAmount)}</span>
          <span className="text-xs text-text-muted">of {formatCurrency(fund.targetAmount)}</span>
        </div>
        <div className="mt-2">
          <ProgressBar value={pct} />
        </div>
        <p className="mt-1 text-xs text-text-muted">
          {pct >= 100 ? 'Goal reached!' : `${formatCurrency(remaining)} to go · contributing ${formatCurrency(fund.monthlyContribution)}/mo`}
        </p>

        {pct < 100 && fund.targetDate && pace.requiredMonthly !== null && (
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-bg-alt px-2.5 py-1.5">
            <span className="text-xs text-text-muted">
              Need <span className="font-semibold text-text">{formatCurrency(pace.requiredMonthly)}/mo</span> to hit this by{' '}
              {formatDate(fund.targetDate, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <Badge tone={pace.onTrack ? 'success' : 'warning'} className="ml-auto shrink-0">
              {pace.onTrack ? 'On track' : `${formatCurrency(Math.max(0, pace.requiredMonthly - fund.monthlyContribution))} short/mo`}
            </Badge>
          </div>
        )}

        {pct < 100 && !fund.targetDate && (
          <p className="mt-2 rounded-lg bg-bg-alt px-2.5 py-1.5 text-xs text-text-muted">
            {fund.monthlyContribution > 0 && pace.etaAtCurrentPace
              ? `At ${formatCurrency(fund.monthlyContribution)}/mo, you'll reach this around ${formatDate(pace.etaAtCurrentPace, { month: 'short', year: 'numeric' })}.`
              : 'Set a monthly contribution to see when you\'ll reach this goal.'}
          </p>
        )}
      </div>

      {fund.status !== 'completed' && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="number"
            min={1}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            className="focus-ring w-20 rounded-lg border border-border bg-surface px-2 py-1.5 text-sm"
            aria-label="Contribution amount"
          />
          <Button
            size="sm"
            variant="secondary"
            onClick={() => contributeSinkingFund(fund.id, amount)}
            disabled={fund.status === 'paused'}
          >
            + Contribute
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSinkingFundStatus(fund.id, fund.status === 'paused' ? 'active' : 'paused')}
          >
            {fund.status === 'paused' ? 'Resume' : 'Pause'}
          </Button>
          {pct >= 100 && (
            <Button size="sm" variant="ghost" onClick={() => setSinkingFundStatus(fund.id, 'completed')}>
              Mark complete
            </Button>
          )}
        </div>
      )}
    </Card>
  )
}
