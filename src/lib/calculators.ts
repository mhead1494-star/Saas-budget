// Pure calculation functions backing the Calculators Hub. Kept framework-free
// so they're easy to unit test and reuse (e.g. Emergency Fund calc feeding a
// pre-filled Sinking Fund).

export interface RetirementInput {
  currentAge: number
  retirementAge: number
  currentSavings: number
  monthlyContribution: number
  expectedReturnPct: number
  targetAmount: number
}
export interface YearlyPoint {
  year: number
  age: number
  balance: number
  contributions: number
  growth: number
}
export interface RetirementResult {
  projectedBalance: number
  totalContributions: number
  totalGrowth: number
  shortfall: number
  series: YearlyPoint[]
}

export function calcRetirement(input: RetirementInput): RetirementResult {
  const years = Math.max(0, input.retirementAge - input.currentAge)
  const monthlyRate = input.expectedReturnPct / 100 / 12
  let balance = input.currentSavings
  let contributions = input.currentSavings
  const series: YearlyPoint[] = [
    { year: 0, age: input.currentAge, balance, contributions, growth: 0 },
  ]
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + input.monthlyContribution
      contributions += input.monthlyContribution
    }
    series.push({ year: y, age: input.currentAge + y, balance, contributions, growth: balance - contributions })
  }
  const projectedBalance = balance
  return {
    projectedBalance,
    totalContributions: contributions,
    totalGrowth: projectedBalance - contributions,
    shortfall: input.targetAmount - projectedBalance,
    series,
  }
}

export interface FireInput {
  monthlyExpenses: number
  savingsRatePct: number
  expectedReturnPct: number
  withdrawalRatePct: number
  currentSavings: number
}
export interface FireResult {
  fireNumber: number
  yearsToFire: number
  fireDate: string
  annualSavings: number
  series: YearlyPoint[]
}

export function calcFire(input: FireInput): FireResult {
  const annualExpenses = input.monthlyExpenses * 12
  const savingsRate = Math.min(0.95, Math.max(0.001, input.savingsRatePct / 100))
  const annualIncome = annualExpenses / (1 - savingsRate)
  const annualSavings = annualIncome - annualExpenses
  const fireNumber = annualExpenses / Math.max(0.001, input.withdrawalRatePct / 100)
  const r = input.expectedReturnPct / 100

  let balance = input.currentSavings
  const series: YearlyPoint[] = [{ year: 0, age: 0, balance, contributions: balance, growth: 0 }]
  let years = 0
  const maxYears = 80
  let contributions = balance
  while (balance < fireNumber && years < maxYears) {
    balance = balance * (1 + r) + annualSavings
    contributions += annualSavings
    years++
    series.push({ year: years, age: years, balance, contributions, growth: balance - contributions })
  }

  const fireDate = new Date()
  fireDate.setFullYear(fireDate.getFullYear() + years)

  return {
    fireNumber,
    yearsToFire: years,
    fireDate: fireDate.toISOString().slice(0, 10),
    annualSavings,
    series,
  }
}

export interface MortgageInput {
  homePrice: number
  downPayment: number
  ratePct: number
  termYears: number
}
export interface AmortizationRow {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}
export interface MortgageResult {
  loanAmount: number
  monthlyPayment: number
  totalInterest: number
  totalPaid: number
  schedule: AmortizationRow[]
  yearlySchedule: { year: number; balance: number; cumulativeInterest: number }[]
}

export function calcMortgage(input: MortgageInput): MortgageResult {
  const loanAmount = Math.max(0, input.homePrice - input.downPayment)
  const monthlyRate = input.ratePct / 100 / 12
  const n = input.termYears * 12
  const monthlyPayment =
    monthlyRate === 0 ? loanAmount / n : (loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n))

  let balance = loanAmount
  const schedule: AmortizationRow[] = []
  let cumulativeInterest = 0
  const yearlySchedule: { year: number; balance: number; cumulativeInterest: number }[] = []
  for (let m = 1; m <= n; m++) {
    const interest = balance * monthlyRate
    const principal = Math.min(balance, monthlyPayment - interest)
    balance = Math.max(0, balance - principal)
    cumulativeInterest += interest
    schedule.push({ month: m, payment: monthlyPayment, principal, interest, balance })
    if (m % 12 === 0) {
      yearlySchedule.push({ year: m / 12, balance, cumulativeInterest })
    }
  }

  return {
    loanAmount,
    monthlyPayment,
    totalInterest: cumulativeInterest,
    totalPaid: cumulativeInterest + loanAmount,
    schedule,
    yearlySchedule,
  }
}

export interface Debt {
  id: string
  name: string
  balance: number
  ratePct: number
  minPayment: number
}
export interface DebtPayoffMonth {
  month: number
  totalBalance: number
}
export interface DebtPayoffResult {
  months: number
  totalInterest: number
  totalPaid: number
  timeline: DebtPayoffMonth[]
  payoffOrder: string[]
}

function simulatePayoff(debts: Debt[], extraPayment: number, order: 'snowball' | 'avalanche'): DebtPayoffResult {
  const working = debts.map((d) => ({ ...d }))
  const sorted =
    order === 'snowball'
      ? [...working].sort((a, b) => a.balance - b.balance)
      : [...working].sort((a, b) => b.ratePct - a.ratePct)

  const timeline: DebtPayoffMonth[] = []
  let month = 0
  let totalInterest = 0
  let totalPaid = 0
  const payoffOrder: string[] = []
  const maxMonths = 600

  while (sorted.some((d) => d.balance > 0.01) && month < maxMonths) {
    month++

    // 1. accrue interest on every open balance
    for (const debt of sorted) {
      if (debt.balance <= 0) continue
      const interest = debt.balance * (debt.ratePct / 100 / 12)
      debt.balance += interest
      totalInterest += interest
    }

    // 2. pay the minimum on every open debt; extra minimum budget from
    // already-paid-off debts rolls into the shared pool below
    let pool = extraPayment
    for (const debt of sorted) {
      if (debt.balance <= 0) continue
      const due = Math.min(debt.balance, debt.minPayment)
      debt.balance -= due
      totalPaid += due
    }

    // 3. throw everything freed up this month at the priority target,
    // cascading into the next debt once one is paid off
    for (const debt of sorted) {
      if (pool <= 0) break
      if (debt.balance <= 0) continue
      const pay = Math.min(pool, debt.balance)
      debt.balance -= pay
      pool -= pay
      totalPaid += pay
    }

    sorted.forEach((d) => {
      if (d.balance <= 0.01) {
        d.balance = 0
        if (!payoffOrder.includes(d.name)) payoffOrder.push(d.name)
      }
    })
    const totalBalance = sorted.reduce((s, d) => s + d.balance, 0)
    timeline.push({ month, totalBalance: Math.round(totalBalance) })
  }

  return { months: month, totalInterest, totalPaid, timeline, payoffOrder }
}

export function calcDebtPayoff(debts: Debt[], extraPayment: number) {
  return {
    snowball: simulatePayoff(debts, extraPayment, 'snowball'),
    avalanche: simulatePayoff(debts, extraPayment, 'avalanche'),
  }
}

export interface EmergencyFundInput {
  monthlyExpenses: number
  desiredMonths: number
  currentSavings: number
  monthlyContribution: number
}
export interface EmergencyFundResult {
  targetAmount: number
  remaining: number
  monthsToGoal: number
}

export function calcEmergencyFund(input: EmergencyFundInput): EmergencyFundResult {
  const targetAmount = input.monthlyExpenses * input.desiredMonths
  const remaining = Math.max(0, targetAmount - input.currentSavings)
  const monthsToGoal = input.monthlyContribution > 0 ? Math.ceil(remaining / input.monthlyContribution) : Infinity
  return { targetAmount, remaining, monthsToGoal }
}

export interface InvestmentGrowthInput {
  initialAmount: number
  monthlyContribution: number
  ratePct: number
  years: number
  compoundingPerYear: number
}
export interface InvestmentGrowthResult {
  finalBalance: number
  totalContributions: number
  totalGrowth: number
  series: { year: number; balance: number; contributions: number; growth: number }[]
}

export function calcInvestmentGrowth(input: InvestmentGrowthInput): InvestmentGrowthResult {
  const periodsPerYear = input.compoundingPerYear
  const ratePerPeriod = input.ratePct / 100 / periodsPerYear
  const contributionPerPeriod = (input.monthlyContribution * 12) / periodsPerYear

  let balance = input.initialAmount
  let contributions = input.initialAmount
  const series = [{ year: 0, balance, contributions, growth: 0 }]

  for (let y = 1; y <= input.years; y++) {
    for (let p = 0; p < periodsPerYear; p++) {
      balance = balance * (1 + ratePerPeriod) + contributionPerPeriod
      contributions += contributionPerPeriod
    }
    series.push({ year: y, balance, contributions, growth: balance - contributions })
  }

  return {
    finalBalance: balance,
    totalContributions: contributions,
    totalGrowth: balance - contributions,
    series,
  }
}
