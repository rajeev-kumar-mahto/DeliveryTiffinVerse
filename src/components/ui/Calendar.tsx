import { useMemo, useState } from 'react'
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

export interface CalendarEvent {
  id: string
  title: string
  date: string
  tone?: string
}

const seedEvents: CalendarEvent[] = [
  { id: 'e-1', title: 'Sprint planning', date: '2026-06-10', tone: 'primary' },
  { id: 'e-2', title: 'Release v1.1', date: '2026-06-15', tone: 'success' },
  { id: 'e-3', title: 'Design review', date: '2026-06-15', tone: 'warning' },
  { id: 'e-4', title: 'Team offsite', date: '2026-06-22', tone: 'info' },
]

export function Calendar({ events = seedEvents }: { events?: CalendarEvent[] }) {
  const [month, setMonth] = useState(() => new Date(2026, 5, 1))
  const [selected, setSelected] = useState<Date | null>(new Date(2026, 5, 10))
  const days = useMemo(() => eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) }), [month])
  const selectedEvents = selected ? events.filter((event) => event.date === format(selected, 'yyyy-MM-dd')) : []
  return (
    <div className="row g-3">
      <div className="col-12 col-lg-8">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="mb-0">{format(month, 'MMMM yyyy')}</h5>
          <div className="btn-group">
            <button type="button" className="btn btn-outline-secondary btn-sm" aria-label="Previous month" onClick={() => setMonth((m) => subMonths(m, 1))}>
              <ChevronLeft size={16} />
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setMonth(new Date(2026, 5, 1))}>
              Today
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" aria-label="Next month" onClick={() => setMonth((m) => addMonths(m, 1))}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <div className="d-grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-muted small fw-semibold py-1">
              {day}
            </div>
          ))}
          {days.map((day) => {
            const dayEvents = events.filter((event) => event.date === format(day, 'yyyy-MM-dd'))
            return (
              <button
                key={day.toISOString()}
                type="button"
                className={clsx('btn text-start p-2', isSameDay(day, new Date(2026, 5, 10)) && 'btn-outline-primary', selected && isSameDay(day, selected) ? 'btn-primary' : 'btn-light', !isSameMonth(day, month) && 'opacity-50')}
                style={{ minHeight: 64 }}
                onClick={() => setSelected(day)}
              >
                <span className="d-block small fw-semibold">{format(day, 'd')}</span>
                {dayEvents.slice(0, 2).map((event) => (
                  <span key={event.id} className={`d-block text-truncate badge text-bg-${event.tone ?? 'primary'} mt-1`} style={{ fontSize: 10 }}>
                    {event.title}
                  </span>
                ))}
              </button>
            )
          })}
        </div>
      </div>
      <div className="col-12 col-lg-4">
        <div className="card">
          <div className="card-header">
            <strong>{selected ? format(selected, 'EEEE, d MMMM yyyy') : 'Pick a day'}</strong>
          </div>
          <ul className="list-group list-group-flush">
            {selectedEvents.length === 0 && <li className="list-group-item text-muted small">No events on this day.</li>}
            {selectedEvents.map((event) => (
              <li key={event.id} className="list-group-item d-flex align-items-center gap-2">
                <span className={`rounded-circle bg-${event.tone ?? 'primary'}`} style={{ width: 10, height: 10 }} />
                {event.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
