import { useRef, useState } from 'react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Select } from './ui/Field'
import { useStore } from '../store/useStore'
import { parseCsv, parseFlexibleAmount, parseFlexibleDate } from '../lib/csv'
import { formatCurrency } from '../lib/format'

function guessColumn(headers: string[], candidates: string[]): number {
  const lower = headers.map((h) => h.toLowerCase())
  for (const c of candidates) {
    const idx = lower.findIndex((h) => h.includes(c))
    if (idx !== -1) return idx
  }
  return -1
}

export function ImportCsvModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const accounts = useStore((s) => s.accounts)
  const importTransactions = useStore((s) => s.importTransactions)

  const [step, setStep] = useState<'select' | 'map' | 'done'>('select')
  const [rows, setRows] = useState<string[][]>([])
  const [dateCol, setDateCol] = useState(0)
  const [merchantCol, setMerchantCol] = useState(1)
  const [amountCol, setAmountCol] = useState(2)
  const [flipSign, setFlipSign] = useState(false)
  const [accountId, setAccountId] = useState(() => accounts.find((a) => a.type === 'checking')?.id ?? accounts[0]?.id ?? '')
  const [error, setError] = useState('')
  const [resultCount, setResultCount] = useState(0)
  const [skippedCount, setSkippedCount] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function reset() {
    setStep('select')
    setRows([])
    setError('')
    setResultCount(0)
    setSkippedCount(0)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleFile(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result ?? '')
      const parsed = parseCsv(text)
      if (parsed.length < 2) {
        setError('Could not find any data rows in that file.')
        return
      }
      const headers = parsed[0]
      setDateCol(Math.max(0, guessColumn(headers, ['date'])))
      setMerchantCol(Math.max(0, guessColumn(headers, ['description', 'merchant', 'payee', 'name', 'details'])))
      setAmountCol(Math.max(0, guessColumn(headers, ['amount', 'value'])))
      setRows(parsed)
      setError('')
      setStep('map')
    }
    reader.onerror = () => setError('Could not read that file.')
    reader.readAsText(file)
  }

  function runImport() {
    if (!accountId) {
      setError('Add an account first.')
      return
    }
    const dataRows = rows.slice(1)
    const built: { date: string; merchant: string; amount: number; accountId: string }[] = []
    let skipped = 0
    dataRows.forEach((row) => {
      const date = parseFlexibleDate(row[dateCol] ?? '')
      const merchant = (row[merchantCol] ?? '').trim()
      let amount = parseFlexibleAmount(row[amountCol] ?? '')
      if (!date || !merchant || amount === null) {
        skipped++
        return
      }
      if (flipSign) amount = -amount
      built.push({ date, merchant, amount, accountId })
    })
    const imported = importTransactions(built)
    setResultCount(imported)
    setSkippedCount(skipped)
    setStep('done')
  }

  const headers = rows[0] ?? []
  const previewRows = rows.slice(1, 6)

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Import transactions from CSV"
      footer={
        step === 'map' ? (
          <>
            <Button variant="secondary" onClick={() => setStep('select')}>
              Back
            </Button>
            <Button onClick={runImport}>Import {rows.length - 1} row{rows.length - 1 === 1 ? '' : 's'}</Button>
          </>
        ) : step === 'done' ? (
          <Button
            onClick={() => {
              reset()
              onClose()
            }}
          >
            Done
          </Button>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        )
      }
    >
      {step === 'select' && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-text-muted">
            Choose a CSV export from your bank. Most formats work — you'll map the columns on the next step.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
            }}
            className="focus-ring w-full rounded-xl border border-dashed border-border bg-bg-alt px-3 py-8 text-center text-sm text-text-muted"
          />
          {error && <p className="text-xs text-danger">{error}</p>}
        </div>
      )}

      {step === 'map' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
              Date column
              <Select value={dateCol} onChange={(e) => setDateCol(Number(e.target.value))}>
                {headers.map((h, i) => (
                  <option key={i} value={i}>
                    {h || `Column ${i + 1}`}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
              Merchant column
              <Select value={merchantCol} onChange={(e) => setMerchantCol(Number(e.target.value))}>
                {headers.map((h, i) => (
                  <option key={i} value={i}>
                    {h || `Column ${i + 1}`}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
              Amount column
              <Select value={amountCol} onChange={(e) => setAmountCol(Number(e.target.value))}>
                {headers.map((h, i) => (
                  <option key={i} value={i}>
                    {h || `Column ${i + 1}`}
                  </option>
                ))}
              </Select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm text-text">
            <input type="checkbox" checked={flipSign} onChange={(e) => setFlipSign(e.target.checked)} className="h-4 w-4 rounded border-border" />
            Expenses are positive numbers in this file (flip the sign on import)
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
            Import into account
            <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </label>

          {previewRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-xs">
                <thead className="bg-bg-alt text-text-muted">
                  <tr>
                    <th className="px-2 py-1.5 text-left">Date</th>
                    <th className="px-2 py-1.5 text-left">Merchant</th>
                    <th className="px-2 py-1.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, i) => {
                    const date = parseFlexibleDate(row[dateCol] ?? '')
                    const amount = parseFlexibleAmount(row[amountCol] ?? '')
                    return (
                      <tr key={i} className="border-t border-border">
                        <td className="px-2 py-1.5 text-text">{date ?? <span className="text-danger">unparsed</span>}</td>
                        <td className="px-2 py-1.5 text-text">{row[merchantCol] ?? ''}</td>
                        <td className="px-2 py-1.5 text-right text-text">
                          {amount === null ? <span className="text-danger">unparsed</span> : formatCurrency(flipSign ? -amount : amount)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          {error && <p className="text-xs text-danger">{error}</p>}
        </div>
      )}

      {step === 'done' && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-text">
            Imported <span className="font-semibold text-success">{resultCount}</span> transaction{resultCount === 1 ? '' : 's'}.
          </p>
          {skippedCount > 0 && (
            <p className="text-xs text-text-muted">{skippedCount} row{skippedCount === 1 ? '' : 's'} skipped — unrecognized date or amount.</p>
          )}
        </div>
      )}
    </Modal>
  )
}
