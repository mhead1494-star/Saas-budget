import type { CurrencyCode } from '../types'

// Module-level "current currency" so formatCurrency() can be called directly
// from any component without threading a prop everywhere. App.tsx keeps this
// in sync with the store's currency setting via setCurrency().
let currentCurrency: CurrencyCode = 'USD'

export function setCurrency(code: CurrencyCode) {
  currentCurrency = code
}

export function getCurrency(): CurrencyCode {
  return currentCurrency
}

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  GBP: '£',
  EUR: '€',
}

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  USD: 'US Dollar ($)',
  GBP: 'British Pound (£)',
  EUR: 'Euro (€)',
}

export function formatCurrency(value: number, opts: { compact?: boolean } = {}): string {
  if (opts.compact) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currentCurrency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value)
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currentCurrency,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatCurrencyPrecise(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currentCurrency,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatPercent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }): string {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-US', opts)
}

export function formatMonthYear(iso: string): string {
  return formatDate(iso, { month: 'short', year: 'numeric' })
}

export function daysBetween(a: string, b: string): number {
  const d1 = new Date(a + 'T00:00:00')
  const d2 = new Date(b + 'T00:00:00')
  return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
