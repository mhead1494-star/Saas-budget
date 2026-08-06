import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import type { ChallengeTemplate } from '../../lib/gamification'

export function ChallengeTemplateCard({
  template,
  disabled,
  onStart,
}: {
  template: ChallengeTemplate
  disabled: boolean
  onStart: () => void
}) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="text-2xl">{template.icon}</span>
        <div>
          <p className="text-sm font-semibold text-text">{template.title}</p>
          <p className="mt-1 text-xs text-text-muted">{template.description}</p>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between">
        <span className="text-xs font-medium text-primary">+{template.xpReward} XP</span>
        <Button size="sm" variant="secondary" onClick={onStart} disabled={disabled}>
          {disabled ? 'Already active' : 'Start'}
        </Button>
      </div>
    </Card>
  )
}
