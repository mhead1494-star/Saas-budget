import { useMemo, useState } from 'react'
import { useStore, monthlyIncomeOf } from '../store/useStore'
import { todayISO } from '../lib/format'
import {
  CHALLENGE_TEMPLATES,
  computeEarnedBadges,
  computeLevel,
  defaultChallengeRange,
  evaluateChallenge,
} from '../lib/gamification'
import type { ChallengeTemplateId } from '../types'
import { EmptyState } from '../components/ui/EmptyState'
import { LevelHeader } from '../components/challenges/LevelHeader'
import { ChallengeCard } from '../components/challenges/ChallengeCard'
import { ChallengeTemplateCard } from '../components/challenges/ChallengeTemplateCard'
import { BadgeGrid } from '../components/challenges/BadgeGrid'
import { StartSavingsSprintModal } from '../components/challenges/StartSavingsSprintModal'

export function Challenges() {
  const challenges = useStore((s) => s.challenges)
  const categories = useStore((s) => s.categories)
  const transactions = useStore((s) => s.transactions)
  const sinkingFunds = useStore((s) => s.sinkingFunds)
  const profile = useStore((s) => s.profile)
  const startChallenge = useStore((s) => s.startChallenge)
  const abandonChallenge = useStore((s) => s.abandonChallenge)

  const [sprintModalOpen, setSprintModalOpen] = useState(false)
  const today = todayISO()

  const evaluations = useMemo(
    () => challenges.map((c) => evaluateChallenge(c, categories, transactions, today)).sort((a, b) => (a.challenge.startDate < b.challenge.startDate ? 1 : -1)),
    [challenges, categories, transactions, today],
  )

  const active = evaluations.filter((e) => e.status === 'active')
  const history = evaluations.filter((e) => e.status !== 'active')

  const earnedBadges = useMemo(
    () => computeEarnedBadges({ evaluations, categories, transactions, sinkingFunds, today }),
    [evaluations, categories, transactions, sinkingFunds, today],
  )
  const earnedIds = useMemo(() => new Set(earnedBadges.map((b) => b.id)), [earnedBadges])
  const level = useMemo(() => computeLevel(evaluations, earnedBadges), [evaluations, earnedBadges])

  const activeTemplateIds = new Set(active.map((e) => e.challenge.templateId))
  const suggestedSprintTarget = Math.max(50, Math.round((monthlyIncomeOf(profile) * 0.1) / 10) * 10)

  function handleStart(templateId: ChallengeTemplateId) {
    if (templateId === 'savings-sprint') {
      setSprintModalOpen(true)
      return
    }
    startChallenge(templateId, defaultChallengeRange(templateId, today))
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Challenges</h1>
        <p className="mt-1 text-sm text-text-muted">Build good habits, earn XP, and unlock badges along the way.</p>
      </div>

      <LevelHeader level={level} badgeCount={earnedBadges.length} />

      <div>
        <h2 className="mb-3 text-sm font-semibold text-text">Active challenges</h2>
        {active.length === 0 ? (
          <EmptyState icon="🎮" title="No active challenges" description="Start one below to begin earning XP." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {active.map((e) => (
              <ChallengeCard key={e.challenge.id} evaluation={e} onAbandon={abandonChallenge} />
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-text">Start a challenge</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHALLENGE_TEMPLATES.map((t) => (
            <ChallengeTemplateCard key={t.id} template={t} disabled={activeTemplateIds.has(t.id)} onStart={() => handleStart(t.id)} />
          ))}
        </div>
      </div>

      <BadgeGrid earnedIds={earnedIds} />

      {history.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-text">History</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {history.map((e) => (
              <ChallengeCard key={e.challenge.id} evaluation={e} onAbandon={abandonChallenge} />
            ))}
          </div>
        </div>
      )}

      <StartSavingsSprintModal
        open={sprintModalOpen}
        onClose={() => setSprintModalOpen(false)}
        suggestedTarget={suggestedSprintTarget}
        onStart={(targetAmount) => startChallenge('savings-sprint', defaultChallengeRange('savings-sprint', today), targetAmount)}
      />
    </div>
  )
}
