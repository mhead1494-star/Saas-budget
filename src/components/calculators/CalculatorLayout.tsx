import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface CalculatorLayoutProps {
  icon: string
  title: string
  description: string
  inputs: ReactNode
  results: ReactNode
}

export function CalculatorLayout({ icon, title, description, inputs, results }: CalculatorLayoutProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/calculators" className="focus-ring text-sm text-text-muted hover:text-text">
          ← All calculators
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-text">
          <span className="mr-2">{icon}</span>
          {title}
        </h1>
        <p className="mt-1 text-sm text-text-muted">{description}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">{inputs}</div>
        <div className="lg:col-span-3">{results}</div>
      </div>
    </div>
  )
}

export function ResultStat({ label, value, tone }: { label: string; value: string; tone?: 'success' | 'danger' }) {
  return (
    <div>
      <p className="text-xs font-medium text-text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${tone === 'success' ? 'text-success' : tone === 'danger' ? 'text-danger' : 'text-text'}`}>
        {value}
      </p>
    </div>
  )
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  prefix,
  suffix,
  hint,
}: {
  id: string
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  prefix?: string
  suffix?: string
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-text">
        {label}
      </label>
      <div className="flex items-center gap-2">
        {prefix && <span className="text-sm text-text-muted">{prefix}</span>}
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const raw = parseFloat(e.target.value)
            const clamped = Number.isNaN(raw) ? min : Math.min(max ?? Infinity, Math.max(min, raw))
            onChange(clamped)
          }}
          className="focus-ring w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text"
        />
        {suffix && <span className="text-sm text-text-muted">{suffix}</span>}
      </div>
      {hint && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  )
}
