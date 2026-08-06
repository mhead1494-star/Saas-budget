import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from './store/useStore'
import { applyTheme } from './theme/themes'
import { setCurrency } from './lib/format'
import { AppShell } from './components/layout/AppShell'
import { Landing } from './pages/Landing'
import { Onboarding } from './pages/onboarding/Onboarding'
import { Dashboard } from './pages/Dashboard'
import { Budgets } from './pages/Budgets'
import { CashFlow } from './pages/CashFlow'
import { NetWorth } from './pages/NetWorth'
import { SinkingFunds } from './pages/SinkingFunds'
import { Subscriptions } from './pages/Subscriptions'
import { Debts } from './pages/Debts'
import { Calendar } from './pages/Calendar'
import { Reports } from './pages/Reports'
import { Challenges } from './pages/Challenges'
import { CalculatorsHub } from './pages/calculators/CalculatorsHub'
import { RetirementCalculator } from './pages/calculators/RetirementCalculator'
import { FireCalculator } from './pages/calculators/FireCalculator'
import { MortgageCalculator } from './pages/calculators/MortgageCalculator'
import { DebtPayoffCalculator } from './pages/calculators/DebtPayoffCalculator'
import { EmergencyFundCalculator } from './pages/calculators/EmergencyFundCalculator'
import { InvestmentGrowthCalculator } from './pages/calculators/InvestmentGrowthCalculator'
import { WhatIfCalculator } from './pages/calculators/WhatIfCalculator'
import { Settings } from './pages/Settings'

function RequireOnboarded({ children }: { children: ReactNode }) {
  const complete = useStore((s) => s.profile.onboardingComplete)
  if (!complete) return <Navigate to="/onboarding" replace />
  return <>{children}</>
}

export default function App() {
  const themeId = useStore((s) => s.themeId)
  const mode = useStore((s) => s.mode)
  const currency = useStore((s) => s.currency)

  useEffect(() => {
    applyTheme(themeId, mode)
  }, [themeId, mode])

  // Synchronous (not an effect) so the very first render already formats
  // currency correctly instead of flashing the previous symbol for a frame.
  setCurrency(currency)

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route
        element={
          <RequireOnboarded>
            <AppShell />
          </RequireOnboarded>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/cashflow" element={<CashFlow />} />
        <Route path="/net-worth" element={<NetWorth />} />
        <Route path="/sinking-funds" element={<SinkingFunds />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/debts" element={<Debts />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/calculators" element={<CalculatorsHub />} />
        <Route path="/calculators/retirement" element={<RetirementCalculator />} />
        <Route path="/calculators/fire" element={<FireCalculator />} />
        <Route path="/calculators/mortgage" element={<MortgageCalculator />} />
        <Route path="/calculators/debt-payoff" element={<DebtPayoffCalculator />} />
        <Route path="/calculators/emergency-fund" element={<EmergencyFundCalculator />} />
        <Route path="/calculators/investment-growth" element={<InvestmentGrowthCalculator />} />
        <Route path="/calculators/what-if" element={<WhatIfCalculator />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
