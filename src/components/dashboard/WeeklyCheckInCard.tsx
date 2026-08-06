import { Card } from '../ui/Card'
import { formatCurrency } from '../../lib/format'
import type { WeeklyCheckIn } from '../../lib/weeklyCheckIn'

export function WeeklyCheckInCard({ checkIn, onDismiss }: { checkIn: WeeklyCheckIn; onDismiss: () => void }) {
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-accent/60 to-transparent">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Weekly check-in</p>
          <p className="mt-0.5 text-sm text-text-muted">{checkIn.rangeLabel}</p>
        </div>
        <button
          onClick={onDismiss}
          aria-label="Dismiss weekly check-in"
          className="focus-ring shrink-0 rounded-full p-1 text-text-muted hover:bg-bg-alt"
        >
          ✕
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium text-success">Wins</p>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {checkIn.wins.map((w, i) => (
              <li key={i} className="flex items-start gap-1.5 text-sm text-text">
                <span aria-hidden="true">✅</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-medium text-warning">Risks</p>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {checkIn.risks.map((r, i) => (
              <li key={i} className="flex items-start gap-1.5 text-sm text-text">
                <span aria-hidden="true">⚠️</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-primary/20 bg-surface p-3">
        <p className="text-xs font-medium text-primary">Suggested action</p>
        <p className="mt-1 text-sm text-text">{checkIn.suggestedAction}</p>
      </div>

      <p className="mt-3 text-xs text-text-muted">
        Net this week: <span className={checkIn.netThisWeek >= 0 ? 'text-success' : 'text-danger'}>{formatCurrency(checkIn.netThisWeek)}</span>
      </p>
    </Card>
  )
}
