import type { Debt } from '../types'
import { formatCurrency } from './format'

export interface WhatIfInput {
  debts: Debt[]
  extraMonthly: number
  horizonMonths: number
  savingsApy: number
}

export interface WhatIfScenarioResult {
  endingDebtBalance: number
  endingSavings: number
  interestPaid: number
  netPosition: number
}

export interface WhatIfMonthPoint {
  month: number
  debtFirstNetPosition: number
  saveFirstNetPosition: number
}

export interface WhatIfResult {
  debtFirst: WhatIfScenarioResult
  saveFirst: WhatIfScenarioResult
  series: WhatIfMonthPoint[]
  verdict: string
}

/** Extra cash goes toward the highest-rate debt (avalanche order); once debts are clear, the full extra amount compounds as savings instead. */
function simulateDebtFirst(debts: Debt[], extraMonthly: number, horizonMonths: number, savingsApy: number) {
  const working = debts.map((d) => ({ ...d }))
  const sorted = [...working].sort((a, b) => b.ratePct - a.ratePct)
  const monthlySavingsRate = savingsApy / 100 / 12
  let interestPaid = 0
  let savings = 0
  const series: number[] = []

  for (let m = 1; m <= horizonMonths; m++) {
    sorted.forEach((d) => {
      if (d.balance <= 0) return
      const interest = d.balance * (d.ratePct / 100 / 12)
      d.balance += interest
      interestPaid += interest
    })
    sorted.forEach((d) => {
      if (d.balance <= 0) return
      d.balance -= Math.min(d.balance, d.minPayment)
    })
    let pool = extraMonthly
    for (const d of sorted) {
      if (pool <= 0) break
      if (d.balance <= 0) continue
      const pay = Math.min(pool, d.balance)
      d.balance -= pay
      pool -= pay
    }
    savings = savings * (1 + monthlySavingsRate) + pool
    sorted.forEach((d) => {
      if (d.balance <= 0.01) d.balance = 0
    })
    series.push(savings - sorted.reduce((s, d) => s + d.balance, 0))
  }

  const remainingDebt = sorted.reduce((s, d) => s + d.balance, 0)
  return {
    result: {
      endingDebtBalance: Math.round(remainingDebt),
      endingSavings: Math.round(savings),
      interestPaid: Math.round(interestPaid),
      netPosition: Math.round(savings - remainingDebt),
    },
    series,
  }
}

/** Debts continue at minimum payments only; the extra amount compounds as savings from month one. */
function simulateSaveFirst(debts: Debt[], extraMonthly: number, horizonMonths: number, savingsApy: number) {
  const working = debts.map((d) => ({ ...d }))
  const monthlySavingsRate = savingsApy / 100 / 12
  let interestPaid = 0
  let savings = 0
  const series: number[] = []

  for (let m = 1; m <= horizonMonths; m++) {
    working.forEach((d) => {
      if (d.balance <= 0) return
      const interest = d.balance * (d.ratePct / 100 / 12)
      d.balance += interest
      interestPaid += interest
    })
    working.forEach((d) => {
      if (d.balance <= 0) return
      d.balance -= Math.min(d.balance, d.minPayment)
    })
    savings = savings * (1 + monthlySavingsRate) + extraMonthly
    working.forEach((d) => {
      if (d.balance <= 0.01) d.balance = 0
    })
    series.push(savings - working.reduce((s, d) => s + d.balance, 0))
  }

  const remainingDebt = working.reduce((s, d) => s + d.balance, 0)
  return {
    result: {
      endingDebtBalance: Math.round(remainingDebt),
      endingSavings: Math.round(savings),
      interestPaid: Math.round(interestPaid),
      netPosition: Math.round(savings - remainingDebt),
    },
    series,
  }
}

export function simulateWhatIf(input: WhatIfInput): WhatIfResult {
  const { debts, extraMonthly, horizonMonths, savingsApy } = input
  const debtFirst = simulateDebtFirst(debts, extraMonthly, horizonMonths, savingsApy)
  const saveFirst = simulateSaveFirst(debts, extraMonthly, horizonMonths, savingsApy)

  const series: WhatIfMonthPoint[] = Array.from({ length: horizonMonths }, (_, i) => ({
    month: i + 1,
    debtFirstNetPosition: Math.round(debtFirst.series[i]),
    saveFirstNetPosition: Math.round(saveFirst.series[i]),
  }))

  const diff = debtFirst.result.netPosition - saveFirst.result.netPosition
  const verdict =
    Math.abs(diff) < 1
      ? `Both approaches land in roughly the same place after ${horizonMonths} months.`
      : diff > 0
        ? `Paying debt down first leaves you ${formatCurrency(diff)} better off after ${horizonMonths} months.`
        : `Growing savings first leaves you ${formatCurrency(Math.abs(diff))} better off after ${horizonMonths} months.`

  return { debtFirst: debtFirst.result, saveFirst: saveFirst.result, series, verdict }
}
