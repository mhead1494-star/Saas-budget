import { Link, Navigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

const FEATURES = [
  { icon: '💰', title: 'Monthly & paycheck budgeting', desc: 'Envelope-style monthly budgets or per-paycheck allocation — your call, switch anytime.' },
  { icon: '📈', title: 'Cash flow forecasting', desc: 'See 30/60/90 days ahead with a confidence band and low-balance warnings.' },
  { icon: '🎯', title: 'Sinking funds & goals', desc: 'Save toward Emergency Funds, vacations, and more with a clear pace toward each target.' },
  { icon: '🔁', title: 'Subscription tracking', desc: 'Catch renewals before they surprise you, and see your total recurring spend at a glance.' },
  { icon: '🧮', title: '6 premium calculators', desc: 'Retirement, FIRE, mortgage, debt payoff, emergency fund, and investment growth.' },
  { icon: '✨', title: 'Financial Health Score', desc: 'One transparent number blending savings rate, budget adherence, debt, and more.' },
]

export function Landing() {
  const onboardingComplete = useStore((s) => s.profile.onboardingComplete)
  if (onboardingComplete) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-bg">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold">C</div>
          <span className="text-lg font-semibold text-text">Clarity</span>
        </div>
        <Link to="/onboarding" className="focus-ring text-sm font-medium text-text-muted hover:text-text">
          I already have an account
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24 pt-10 sm:pt-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
            Personal finance, without the spreadsheet
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-text sm:text-5xl">
            Budget with clarity, not chaos.
          </h1>
          <p className="mt-4 text-lg text-text-muted">
            Clarity blends monthly and paycheck budgeting, cash flow forecasting, sinking funds, subscriptions, and
            a suite of financial calculators into one clean dashboard.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/onboarding">
              <Button className="px-6 py-3 text-base">Get Started</Button>
            </Link>
            <Link to="/onboarding" className="focus-ring text-sm font-medium text-text-muted hover:text-text">
              I already have an account →
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="animate-fade-in text-left">
              <div className="text-2xl">{f.icon}</div>
              <h3 className="mt-3 text-sm font-semibold text-text">{f.title}</h3>
              <p className="mt-1.5 text-sm text-text-muted">{f.desc}</p>
            </Card>
          ))}
        </div>
      </main>

      <footer className="border-t border-border px-6 py-8 text-center text-xs text-text-muted">
        Clarity is a demo product using locally stored, mock financial data — no bank connection required.
      </footer>
    </div>
  )
}
