import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { Button } from './ui/Button'

interface TourStep {
  selector: string
  title: string
  description: string
}

const STEPS: TourStep[] = [
  {
    selector: '[data-tour="nav"]',
    title: 'Get around Clarity',
    description: 'Use the sidebar to jump between your Dashboard, Budgets, Cash Flow forecast, Sinking Funds, Subscriptions, and Calculators.',
  },
  {
    selector: '[data-tour="kpi-cards"]',
    title: 'Your financial snapshot',
    description: 'These cards track balance, income vs. spend, net cash flow, and your Financial Health Score — click the score for a full breakdown.',
  },
  {
    selector: '[data-tour="add-transaction"]',
    title: 'Log a transaction anytime',
    description: 'Use this button from anywhere in the app to record income or an expense — your budgets and charts update instantly.',
  },
]

export function TutorialOverlay() {
  const showTutorial = useStore((s) => s.showTutorial)
  const endTutorial = useStore((s) => s.endTutorial)
  const [stepIndex, setStepIndex] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)

  const step = STEPS[stepIndex]

  useEffect(() => {
    if (!showTutorial) return
    setStepIndex(0)
  }, [showTutorial])

  useEffect(() => {
    if (!showTutorial) return
    function update() {
      const el = document.querySelector(step.selector)
      setRect(el ? el.getBoundingClientRect() : null)
    }
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [showTutorial, step])

  if (!showTutorial) return null

  const isLast = stepIndex === STEPS.length - 1
  const cardTop = rect ? Math.min(window.innerHeight - 220, rect.bottom + 12) : window.innerHeight / 2 - 90
  const cardLeft = rect ? Math.min(window.innerWidth - 340, Math.max(16, rect.left)) : window.innerWidth / 2 - 160

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Product tour">
      <div className="absolute inset-0 bg-black/50" onClick={endTutorial} aria-hidden="true" />
      {rect && (
        <div
          className="pointer-events-none absolute rounded-xl ring-4 ring-primary transition-all duration-300"
          style={{
            top: rect.top - 6,
            left: rect.left - 6,
            width: rect.width + 12,
            height: rect.height + 12,
          }}
        />
      )}
      <div
        className="animate-fade-in absolute w-80 rounded-2xl border border-border bg-surface p-5 shadow-xl transition-all duration-300"
        style={{ top: cardTop, left: cardLeft }}
      >
        <p className="text-xs font-medium text-primary">
          Step {stepIndex + 1} of {STEPS.length}
        </p>
        <h3 className="mt-1 text-sm font-semibold text-text">{step.title}</h3>
        <p className="mt-1.5 text-sm text-text-muted">{step.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={endTutorial}>
            Skip tour
          </Button>
          <Button
            size="sm"
            onClick={() => (isLast ? endTutorial() : setStepIndex((i) => i + 1))}
          >
            {isLast ? 'Done' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  )
}
