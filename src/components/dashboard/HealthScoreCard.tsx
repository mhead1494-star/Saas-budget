import { useState } from 'react'
import { Gauge } from '../charts/Gauge'
import { Modal } from '../ui/Modal'
import { ProgressBar } from '../ui/ProgressBar'
import type { HealthScoreResult } from '../../lib/financialHealth'

export function HealthScoreCard({ result }: { result: HealthScoreResult }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="focus-ring rounded-2xl border border-border bg-surface p-5 text-left shadow-sm shadow-black/[0.03] transition-transform hover:-translate-y-0.5"
      >
        <p className="text-xs font-medium text-text-muted">Financial Health Score</p>
        <div className="mt-1 flex items-center gap-3">
          <Gauge score={result.score} size={92} strokeWidth={10} />
          <div>
            <p className="text-sm font-semibold text-text">{result.label}</p>
            <p className="text-xs text-text-muted">Tap for breakdown</p>
          </div>
        </div>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Financial Health Score breakdown">
        <div className="flex flex-col items-center gap-1 pb-4">
          <Gauge score={result.score} size={140} strokeWidth={14} />
          <p className="text-sm font-semibold text-text">{result.label}</p>
        </div>
        <div className="flex flex-col gap-4">
          {result.factors.map((f) => (
            <div key={f.key}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-text">{f.label}</span>
                <span className="text-text-muted">
                  {f.score}/100 · {Math.round(f.weight * 100)}% weight
                </span>
              </div>
              <div className="mt-1.5">
                <ProgressBar value={f.score} />
              </div>
              <p className="mt-1 text-xs text-text-muted">{f.description}</p>
            </div>
          ))}
        </div>
      </Modal>
    </>
  )
}
