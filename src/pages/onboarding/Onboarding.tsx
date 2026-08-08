import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '../../store/useStore'
import { setCurrency } from '../../lib/format'
import { OnboardingLayout } from './OnboardingLayout'
import { initialWizardState } from './wizardState'
import {
  WelcomeStepContent,
  PayStructureStepContent,
  AccountsStepContent,
  CategoriesStepContent,
  SinkingFundStepContent,
  BillsStepContent,
  ThemeStepContent,
} from './steps'

export function Onboarding() {
  const onboardingComplete = useStore((s) => s.profile.onboardingComplete)
  const finishOnboarding = useStore((s) => s.finishOnboarding)
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [state, setState] = useState(initialWizardState())

  if (onboardingComplete) return <Navigate to="/dashboard" replace />

  // Synchronous (not an effect), same rationale as App.tsx: so every amount
  // shown during onboarding reflects the currency just picked, not a stale
  // default, without a one-frame flash of the wrong symbol.
  setCurrency(state.currency)

  function update(patch: Partial<typeof state>) {
    setState((s) => ({ ...s, ...patch }))
  }

  function finish() {
    finishOnboarding({
      name: state.name,
      payStructure: state.payStructure,
      incomeAmount: state.incomeAmount,
      payFrequency: state.payFrequency,
      nextPayDate: state.nextPayDate,
      checkingBalance: state.checkingBalance,
      savingsBalance: state.savingsBalance,
      currency: state.currency,
      selectedCategories: state.selectedCategories,
      sinkingFund: state.sinkingFund && state.sinkingFund.name ? state.sinkingFund : null,
      subscriptions: state.subscriptions,
      themeId: state.themeId,
      mode: state.mode,
    })
    navigate('/dashboard')
  }

  const steps = [
    {
      title: 'Welcome to Clarity',
      subtitle: 'A premium budgeting workspace — monthly or paycheck-based, your choice.',
      content: <WelcomeStepContent state={state} update={update} />,
      onNext: () => setStep(1),
    },
    {
      title: 'How do you get paid?',
      subtitle: 'This sets up your budgeting cadence and cash flow forecast.',
      content: <PayStructureStepContent state={state} update={update} />,
      onNext: () => setStep(2),
      nextDisabled: !state.incomeAmount || state.incomeAmount <= 0,
    },
    {
      title: 'What do you have saved today?',
      subtitle: 'Your real balances — not a guess. This is what Clarity will show as your starting point.',
      content: <AccountsStepContent state={state} update={update} />,
      onNext: () => setStep(3),
    },
    {
      title: 'Set up your core categories',
      subtitle: 'Accept, edit, or skip — you can always change these later.',
      content: <CategoriesStepContent state={state} update={update} />,
      onNext: () => setStep(4),
    },
    {
      title: 'Create your first sinking fund',
      subtitle: 'Save toward a specific goal, separate from your everyday budget.',
      content: <SinkingFundStepContent state={state} update={update} />,
      onNext: () => setStep(5),
      onSkip: () => {
        update({ sinkingFund: null })
        setStep(5)
      },
    },
    {
      title: 'Add your recurring bills',
      subtitle: "Rent, utilities, subscriptions — we'll track due dates and total recurring spend for you.",
      content: <BillsStepContent state={state} update={update} />,
      onNext: () => setStep(6),
      onSkip: () => {
        update({ subscriptions: [] })
        setStep(6)
      },
    },
    {
      title: 'Make it yours',
      subtitle: 'Pick a look for Clarity — purely aesthetic, change it anytime.',
      content: <ThemeStepContent state={state} update={update} />,
      onNext: finish,
      nextLabel: 'Finish → Dashboard',
    },
  ]

  const current = steps[step]

  return (
    <OnboardingLayout
      step={step}
      title={current.title}
      subtitle={current.subtitle}
      onBack={step > 0 ? () => setStep(step - 1) : undefined}
      onNext={current.onNext}
      onSkip={current.onSkip}
      nextLabel={current.nextLabel}
      nextDisabled={current.nextDisabled}
    >
      {current.content}
    </OnboardingLayout>
  )
}
