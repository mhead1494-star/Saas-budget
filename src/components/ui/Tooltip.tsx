import { useId, useState, type ReactNode } from 'react'

interface TooltipProps {
  label: string
  children?: ReactNode
}

/** Small "why am I seeing this" style info affordance, keyboard accessible. */
export function Tooltip({ label, children }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-describedby={id}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        className="focus-ring flex h-4 w-4 items-center justify-center rounded-full bg-bg-alt text-[10px] text-text-muted hover:bg-surface-hover"
      >
        {children ?? 'i'}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="animate-fade-in absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg border border-border bg-surface p-2.5 text-xs text-text-muted shadow-lg"
        >
          {label}
        </span>
      )}
    </span>
  )
}
