import clsx from 'clsx'

interface ProgressBarProps {
  value: number // 0-100+
  color?: string
  trackClassName?: string
  height?: number
  overBudget?: boolean
}

export function ProgressBar({ value, color, trackClassName, height = 8, overBudget }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      className={clsx('w-full overflow-hidden rounded-full bg-bg-alt', trackClassName)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{
          width: `${pct}%`,
          backgroundColor: overBudget ? 'var(--color-danger)' : color ?? 'var(--color-primary)',
        }}
      />
    </div>
  )
}
