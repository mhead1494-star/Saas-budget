import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { useStore } from '../store/useStore'
import { Card, CardHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { buildCalendarEvents, type CalendarEvent } from '../lib/calendar'
import { formatCurrency, formatDate, todayISO } from '../lib/format'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const EVENT_STYLES: Record<CalendarEvent['type'], string> = {
  subscription: 'bg-info/15 text-info',
  debt: 'bg-danger/15 text-danger',
  paycheck: 'bg-success/15 text-success',
}

export function Calendar() {
  const subscriptions = useStore((s) => s.subscriptions)
  const debts = useStore((s) => s.debts)
  const paychecks = useStore((s) => s.paychecks)

  const today = todayISO()
  const [cursor, setCursor] = useState(() => {
    const d = new Date(today + 'T00:00:00')
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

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
    return {
      cells: dayCells,
      rangeStart: firstOfMonth.toISOString().slice(0, 10),
      rangeEnd: lastOfMonth.toISOString().slice(0, 10),
    }
  }, [cursor])

  const events = useMemo(
    () => buildCalendarEvents(subscriptions, debts, paychecks, rangeStart, rangeEnd),
    [subscriptions, debts, paychecks, rangeStart, rangeEnd],
  )

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    events.forEach((e) => {
      const list = map.get(e.date) ?? []
      list.push(e)
      map.set(e.date, list)
    })
    return map
  }, [events])

  const detailDay = selectedDay ?? (events.find((e) => e.date >= today)?.date ?? null)
  const detailEvents = detailDay ? (eventsByDay.get(detailDay) ?? []) : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">Calendar</h1>
          <p className="mt-1 text-sm text-text-muted">Upcoming subscriptions, debt payments, and paychecks.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>
            ←
          </Button>
          <span className="w-36 text-center text-sm font-medium text-text">{monthLabel}</span>
          <Button variant="secondary" size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>
            →
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-text-muted">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((date, i) => {
              if (!date) return <div key={i} className="aspect-square rounded-lg" />
              const dayEvents = eventsByDay.get(date) ?? []
              const isToday = date === today
              const isSelected = date === detailDay
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDay(date)}
                  className={clsx(
                    'focus-ring flex aspect-square flex-col items-center justify-start gap-0.5 rounded-lg border p-1 text-xs transition-colors',
                    isSelected ? 'border-primary bg-accent' : 'border-transparent hover:bg-bg-alt',
                    isToday && !isSelected && 'border-border bg-bg-alt',
                  )}
                >
                  <span className={clsx('font-medium', isToday ? 'text-primary' : 'text-text')}>
                    {Number(date.slice(-2))}
                  </span>
                  <span className="flex flex-wrap items-center justify-center gap-0.5">
                    {dayEvents.slice(0, 3).map((e, idx) => (
                      <span
                        key={idx}
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor:
                            e.type === 'subscription' ? 'var(--color-info)' : e.type === 'debt' ? 'var(--color-danger)' : 'var(--color-success)',
                        }}
                      />
                    ))}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-info" /> Subscriptions</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-danger" /> Debt payments</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" /> Paychecks</span>
          </div>
        </Card>

        <Card>
          <CardHeader title={detailDay ? formatDate(detailDay, { weekday: 'long', month: 'long', day: 'numeric' }) : 'This month'} />
          {detailEvents.length === 0 ? (
            <EmptyState icon="📅" title="Nothing scheduled" description="No subscriptions, debt payments, or paychecks land on this day." />
          ) : (
            <ul className="flex flex-col gap-2">
              {detailEvents.map((e, i) => (
                <li key={i} className={clsx('flex items-center justify-between rounded-lg px-3 py-2 text-sm', EVENT_STYLES[e.type])}>
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true">{e.icon}</span>
                    {e.label}
                  </span>
                  <span className="font-medium">
                    {e.type === 'paycheck' ? '+' : '-'}
                    {formatCurrency(e.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title={`All events in ${monthLabel}`} />
        {events.length === 0 ? (
          <EmptyState icon="📅" title="Nothing scheduled this month" description="Add subscriptions or debts with a due day to see them here." />
        ) : (
          <div className="flex flex-col gap-2">
            {events.map((e, i) => (
              <button
                key={i}
                onClick={() => setSelectedDay(e.date)}
                className="focus-ring flex items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-bg-alt"
              >
                <span className="flex items-center gap-2 text-text">
                  <span aria-hidden="true">{e.icon}</span>
                  {e.label}
                  <span className="text-text-muted">· {formatDate(e.date)}</span>
                </span>
                <span className={clsx('font-medium', e.type === 'paycheck' ? 'text-success' : 'text-text')}>
                  {e.type === 'paycheck' ? '+' : '-'}
                  {formatCurrency(e.amount)}
                </span>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
