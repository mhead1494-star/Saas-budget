/** Minimal RFC4180-ish CSV parser: handles quoted fields, escaped quotes, and CRLF/LF line endings. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
      continue
    }
    if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      field = ''
      if (row.some((cell) => cell.length > 0) || row.length > 1) rows.push(row)
      row = []
    } else {
      field += char
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    if (row.some((cell) => cell.length > 0) || row.length > 1) rows.push(row)
  }

  return rows
}

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
}

/** Parses common bank-export date formats (YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY, "Jan 5 2026") into an ISO date. Returns null if unparseable. */
export function parseFlexibleDate(raw: string): string | null {
  const s = raw.trim()
  if (!s) return null

  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (isoMatch) {
    const [, y, m, d] = isoMatch
    return toIso(Number(y), Number(m), Number(d))
  }

  const slashMatch = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/)
  if (slashMatch) {
    let [, a, b, y] = slashMatch
    const year = y.length === 2 ? 2000 + Number(y) : Number(y)
    // Ambiguous MM/DD vs DD/MM: prefer MM/DD (US bank exports are the common case),
    // falling back to DD/MM if the first part isn't a valid month.
    const first = Number(a)
    const second = Number(b)
    if (first >= 1 && first <= 12) return toIso(year, first, second)
    if (second >= 1 && second <= 12) return toIso(year, second, first)
    return null
  }

  const textMatch = s.match(/^([A-Za-z]{3})[a-z]*\s+(\d{1,2}),?\s+(\d{4})$/)
  if (textMatch) {
    const [, monAbbr, d, y] = textMatch
    const month = MONTHS[monAbbr.toLowerCase()]
    if (month === undefined) return null
    return toIso(Number(y), month + 1, Number(d))
  }

  return null
}

function toIso(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  const d = new Date(year, month - 1, day)
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null
  return d.toISOString().slice(0, 10)
}

/** Parses a money string that may include currency symbols, thousands separators, or parens for negatives. */
export function parseFlexibleAmount(raw: string): number | null {
  const s = raw.trim()
  if (!s) return null
  const negative = /^\(.*\)$/.test(s) || s.startsWith('-')
  const cleaned = s.replace(/[()$£€,\s-]/g, '')
  if (!cleaned) return null
  const value = parseFloat(cleaned)
  if (Number.isNaN(value)) return null
  return negative ? -Math.abs(value) : value
}
