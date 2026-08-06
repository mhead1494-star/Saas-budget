import clsx from 'clsx'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import { Button } from '../ui/Button'
import { formatDate } from '../../lib/format'
import type { ChallengeEvaluation } from '../../lib/gamification'

const STATUS_TONE = { active: 'info', success: 'success', failed: 'danger' } as const
const STATUS_LABEL = { active: 'Active', success: 'Complete', failed: 'Not this time' } as const

export function ChallengeCard({ evaluation, onAbandon }: { evaluation: ChallengeEvaluation; onAbandon: (id: string) => void }) {
  const { challenge, template, status, progressPct, detail } = evaluation
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl">{template.icon}</span>
          <div>
            <p className="text-sm font-semibold text-text">{template.title}</p>
            <p className="text-xs text-text-muted">
              {formatDate(challenge.startDate)} – {formatDate(challenge.endDate)}
            </p>
          </div>
        </div>
        <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
      </div>
      <div className="mt-3">
        <ProgressBar value={progressPct} overBudget={status === 'failed'} />
      </div>
      <p className={clsx('mt-2 text-xs', status === 'failed' ? 'text-danger' : 'text-text-muted')}>{detail}</p>
      {status === 'active' && (
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => onAbandon(challenge.id)}>
            Abandon
          </Button>
        </div>
      )}
    </Card>
  )
}
