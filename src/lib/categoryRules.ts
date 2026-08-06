import type { CategoryRule } from '../types'

/** First rule whose match text appears in the merchant name (case-insensitive), or null if none match. */
export function applyCategoryRules(merchant: string, rules: CategoryRule[]): string | null {
  const lower = merchant.toLowerCase()
  const hit = rules.find((r) => r.matchText && lower.includes(r.matchText.toLowerCase()))
  return hit?.categoryId ?? null
}
