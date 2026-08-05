import type { Insight } from '../../types'
import { Card, CardHeader } from '../ui/Card'
import { Tooltip } from '../ui/Tooltip'
import { EmptyState } from '../ui/EmptyState'
import clsx from 'clsx'

interface InsightsFeedProps {
  insights: Insight[]
  onDismiss: (id: string) => void
}

const SEVERITY_STYLES: Record<Insight['severity'], string> = {
  positive: 'border-success/30 bg-success/5',
  warning: 'border-warning/30 bg-warning/5',
  neutral: 'border-border bg-bg-alt/40',
}

const SEVERITY_ICON: Record<Insight['severity'], string> = {
  positive: '✅',
  warning: '⚠️',
  neutral: '💡',
}

export function InsightsFeed({ insights, onDismiss }: InsightsFeedProps) {
  return (
    <Card>
      <CardHeader title="Monthly insights" subtitle="Rules-based patterns detected from your budget and transactions" />
      {insights.length === 0 ? (
        <EmptyState
          icon="✨"
          title="No insights yet"
          description="As you add transactions and budgets, Clarity will surface patterns worth knowing about here."
        />
      ) : (
        <ul className="flex flex-col gap-2.5">
          {insights.map((insight) => (
            <li
              key={insight.id}
              className={clsx('animate-fade-in flex items-start gap-3 rounded-xl border p-3', SEVERITY_STYLES[insight.severity])}
            >
              <span className="text-base" aria-hidden="true">
                {SEVERITY_ICON[insight.severity]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm text-text">{insight.message}</p>
                  <Tooltip label={`Why am I seeing this? ${insight.detail}`} />
                </div>
              </div>
              <button
                onClick={() => onDismiss(insight.id)}
                aria-label="Dismiss insight"
                className="focus-ring shrink-0 rounded-full p-1 text-text-muted hover:bg-bg-alt"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
