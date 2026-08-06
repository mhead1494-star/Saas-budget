import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'

const CALCULATORS = [
  { to: '/calculators/retirement', icon: '🏖️', title: 'Retirement Calculator', desc: 'Project your balance at retirement and see any shortfall vs. your target.' },
  { to: '/calculators/fire', icon: '🔥', title: 'FIRE Calculator', desc: 'Find your FIRE number and estimated years to financial independence.' },
  { to: '/calculators/mortgage', icon: '🏡', title: 'Mortgage Calculator', desc: 'Monthly payment, amortization schedule, and total interest paid.' },
  { to: '/calculators/debt-payoff', icon: '💳', title: 'Debt Payoff Calculator', desc: 'Compare Snowball vs. Avalanche strategies across multiple debts.' },
  { to: '/calculators/emergency-fund', icon: '🛟', title: 'Emergency Fund Calculator', desc: 'How much to save, and how long it will take at your contribution rate.' },
  { to: '/calculators/investment-growth', icon: '📈', title: 'Investment Growth Calculator', desc: 'See contributions vs. growth-from-returns over time.' },
  { to: '/calculators/what-if', icon: '⚖️', title: 'Debt vs. Savings Simulator', desc: 'See whether extra cash is better spent paying down debt or growing savings.' },
]

export function CalculatorsHub() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Calculators</h1>
        <p className="mt-1 text-sm text-text-muted">Premium financial calculators with live, chart-backed results.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CALCULATORS.map((c) => (
          <Link key={c.to} to={c.to}>
            <Card className="h-full transition-transform hover:-translate-y-0.5">
              <div className="text-2xl">{c.icon}</div>
              <h3 className="mt-3 text-sm font-semibold text-text">{c.title}</h3>
              <p className="mt-1.5 text-sm text-text-muted">{c.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
