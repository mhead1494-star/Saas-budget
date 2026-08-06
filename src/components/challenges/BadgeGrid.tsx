import clsx from 'clsx'
import { Card, CardHeader } from '../ui/Card'
import { BADGE_TEMPLATES } from '../../lib/gamification'

export function BadgeGrid({ earnedIds }: { earnedIds: Set<string> }) {
  return (
    <Card>
      <CardHeader title="Badges" subtitle={`${earnedIds.size} of ${BADGE_TEMPLATES.length} earned`} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {BADGE_TEMPLATES.map((b) => {
          const earned = earnedIds.has(b.id)
          return (
            <div
              key={b.id}
              className={clsx(
                'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center',
                earned ? 'border-primary/30 bg-accent' : 'border-border bg-bg-alt/50',
              )}
            >
              <span className={clsx('text-2xl', !earned && 'grayscale opacity-40')}>{b.icon}</span>
              <p className={clsx('text-xs font-semibold', earned ? 'text-text' : 'text-text-muted')}>{b.name}</p>
              <p className="text-[11px] leading-tight text-text-muted">{b.description}</p>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
