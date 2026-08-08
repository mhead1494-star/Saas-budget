import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { useStore } from '../../store/useStore'
import { buildCalendarEvents } from '../../lib/calendar'
import { todayISO } from '../../lib/format'
import { Card, CardHeader } from '../ui/Card'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export function MiniCalendarCard() {
  const subscriptions = useStore((s) => s.subscriptions)
  const debts = useStore((s) => s.debts)
  const paychecks = useStore((s) => s.paychecks)

  const today = todayISO()
  const cursor = useMemo(() => {
    const d = new Date(today + 'T00:00:00')
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [today])

  const { cells, rangeStart, rangeEnd } = useMemo(() => {
    const firstOfMonth = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
    const lastOfMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0)
    const leadingBlanks = firstOfMonth.getDay()
    const totalDays = lastOfMonth.getDate()
    const dayCells: (string | null)[] = Array.from({ length: leadingBlanks }, () => null)
    for (let d = 1; d <= totalDays; d++) {
      dayCells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d).toISOString().slice(0, 10))
    }
    while (dayCells.length % 7 !== 0) dayCells.push(null)
    return { cells: dayCells, rangeStart: firstOfMonth.toISOString().slice(0, 10), rangeEnd: lastOfMonth.toISOString().slice(0, 10) }
  }, [cursor])

  const eventsByDay = useMemo(() => {
    const events = buildCalendarEvents(subscriptions, debts, paychecks, rangeStart, rangeEnd)
    const map = new Map<string, typeof events>()
    events.forEach((e) => {
      const list = map.get(e.date) ?? []
      list.push(e)
      map.set(e.date, list)
    })
    return map
  }, [subscriptions, debts, paychecks, rangeStart, rangeEnd])

  return (
    <Card>
      <CardHeader
        title="This month"
        subtitle={cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        action={
          <Link to="/calendar" className="focus-ring text-xs font-medium text-primary hover:underline">
            Full calendar →
          </Link>
        }
      />
      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-text-muted">
        {WEEKDAYS.map((w, i) => (
          <div key={i} className="py-0.5">
            {w}
          </div>
        ))}
      </div>
      <div className="mt-0.5 grid grid-cols-7 gap-0.5">
        {cells.map((date, i) => {
          if (!date) return <div key={i} className="aspect-square rounded" />
          const dayEvents = eventsByDay.get(date) ?? []
          const isToday = date === today
          return (
            <div
              key={date}
              className={clsx(
                'flex aspect-square flex-col items-center justify-center gap-0.5 rounded text-[10px]',
                isToday ? 'bg-accent font-semibold text-primary' : 'text-text',
              )}
            >
              <span>{Number(date.slice(-2))}</span>
              {dayEvents.length > 0 && (
                <span className="flex items-center gap-0.5">
                  {dayEvents.slice(0, 3).map((e, idx) => (
                    <span
                      key={idx}
                      className="h-1 w-1 rounded-full"
                      style={{
                        backgroundColor:
                          e.type === 'bill' ? 'var(--color-info)' : e.type === 'debt' ? 'var(--color-danger)' : 'var(--color-success)',
                      }}
                    />
                  ))}
                </span>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-text-muted">
        <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-info" /> Bills</span>
        <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-danger" /> Debts</span>
        <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Paychecks</span>
      </div>
    </Card>
  )
}
