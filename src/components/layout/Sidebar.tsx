import { NavLink } from 'react-router-dom'
import clsx from 'clsx'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/budgets', label: 'Budgets', icon: '📊' },
  { to: '/cashflow', label: 'Cash Flow', icon: '📈' },
  { to: '/net-worth', label: 'Net Worth', icon: '💎' },
  { to: '/sinking-funds', label: 'Sinking Funds', icon: '🎯' },
  { to: '/subscriptions', label: 'Subscriptions', icon: '🔁' },
  { to: '/debts', label: 'Debts', icon: '💳' },
  { to: '/calendar', label: 'Calendar', icon: '📅' },
  { to: '/reports', label: 'Reports', icon: '📋' },
  { to: '/challenges', label: 'Challenges', icon: '🏆' },
  { to: '/calculators', label: 'Calculators', icon: '🧮' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
]

interface SidebarProps {
  mobileOpen: boolean
  onNavigate: () => void
}

export function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  return (
    <>
      <aside
        data-tour="nav"
        className={clsx(
          'fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-border bg-surface p-4 transition-transform lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold">C</div>
          <span className="text-lg font-semibold text-text">Clarity</span>
        </div>
        <nav className="mt-4 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                clsx(
                  'focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-accent text-primary' : 'text-text-muted hover:bg-bg-alt hover:text-text',
                )
              }
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onNavigate} aria-hidden="true" />
      )}
    </>
  )
}
