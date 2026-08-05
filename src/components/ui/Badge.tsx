import type { ReactNode } from 'react'
import clsx from 'clsx'

interface BadgeProps {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'danger' | 'warning' | 'info'
  className?: string
}

const TONE_STYLES: Record<string, string> = {
  neutral: 'bg-bg-alt text-text-muted',
  success: 'bg-success/15 text-success',
  danger: 'bg-danger/15 text-danger',
  warning: 'bg-warning/15 text-warning',
  info: 'bg-info/15 text-info',
}

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', TONE_STYLES[tone], className)}
    >
      {children}
    </span>
  )
}
