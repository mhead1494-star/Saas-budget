import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'
import type { LevelInfo } from '../../lib/gamification'

export function LevelHeader({ level, badgeCount }: { level: LevelInfo; badgeCount: number }) {
  return (
    <Card className="bg-gradient-to-br from-primary/10 to-transparent">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground">
            {level.level}
          </div>
          <div>
            <p className="text-sm font-semibold text-text">Level {level.level}</p>
            <p className="text-xs text-text-muted">
              {level.xp} XP total · {badgeCount} badge{badgeCount === 1 ? '' : 's'} earned
            </p>
          </div>
        </div>
        <div className="w-full max-w-xs flex-1">
          <div className="mb-1 flex items-center justify-between text-xs text-text-muted">
            <span>{level.xpIntoLevel} XP</span>
            <span>{level.xpForNextLevel} XP to level {level.level + 1}</span>
          </div>
          <ProgressBar value={(level.xpIntoLevel / level.xpForNextLevel) * 100} />
        </div>
      </div>
    </Card>
  )
}
