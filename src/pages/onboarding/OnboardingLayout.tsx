import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { TOTAL_STEPS } from './wizardState'

interface OnboardingLayoutProps {
  step: number // 0-indexed
  title: string
  subtitle?: string
  children: ReactNode
  onBack?: () => void
  onNext?: () => void
  onSkip?: () => void
  nextLabel?: string
  nextDisabled?: boolean
}

export function OnboardingLayout({
  step,
  title,
  subtitle,
  children,
  onBack,
  onNext,
  onSkip,
  nextLabel = 'Continue',
  nextDisabled,
}: OnboardingLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-6 pt-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
            C
          </div>
          <span className="font-semibold text-text">Clarity</span>
        </Link>
        <span className="text-xs font-medium text-text-muted">
          Step {step + 1} of {TOTAL_STEPS}
        </span>
      </header>

      <div className="mx-auto mt-4 w-full max-w-2xl px-6">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-alt">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-10">
        <h1 className="text-2xl font-bold text-text">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-text-muted">{subtitle}</p>}
        <div className="animate-fade-in mt-8 flex-1">{children}</div>

        <div className="mt-10 flex items-center justify-between">
          <div>
            {onBack && (
              <Button variant="ghost" onClick={onBack}>
                Back
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {onSkip && (
              <Button variant="ghost" onClick={onSkip}>
                Skip
              </Button>
            )}
            {onNext && (
              <Button onClick={onNext} disabled={nextDisabled}>
                {nextLabel}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
