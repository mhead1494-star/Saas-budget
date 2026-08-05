import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { Button } from '../ui/Button'
import { AddTransactionModal } from '../AddTransactionModal'

interface TopbarProps {
  onMenuClick: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const startTutorial = useStore((s) => s.startTutorial)
  const profile = useStore((s) => s.profile)
  const [addOpen, setAddOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-surface/80 px-4 py-3 backdrop-blur lg:px-6">
      <div className="flex items-center gap-3">
        <button
          className="focus-ring rounded-lg p-2 text-text-muted hover:bg-bg-alt lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
        <div className="hidden text-sm text-text-muted sm:block">
          Welcome back{profile.name ? `, ${profile.name}` : ''}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
          aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="focus-ring flex h-9 w-9 items-center justify-center rounded-full border border-border text-text hover:bg-bg-alt"
        >
          {mode === 'dark' ? '☀️' : '🌙'}
        </button>
        <button
          onClick={startTutorial}
          aria-label="Take the tour"
          className="focus-ring hidden h-9 w-9 items-center justify-center rounded-full border border-border text-text hover:bg-bg-alt sm:flex"
          title="Take the tour"
        >
          ?
        </button>
        <Button data-tour="add-transaction" size="sm" onClick={() => setAddOpen(true)}>
          + Add transaction
        </Button>
      </div>
      <AddTransactionModal open={addOpen} onClose={() => setAddOpen(false)} />
    </header>
  )
}
