import { useMemo, useState } from 'react'
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import clsx from 'clsx'
import { Field } from '@/components/ui/Modal'

export function MultiDatePicker({ label, value, onChange, min, max, disabledDates = [] }: { label: string; value: string[]; onChange: (dates: string[]) => void; min?: string; max?: string; disabledDates?: string[] }) {
  const [month, setMonth] = useState(() => new Date())
  const days = useMemo(() => eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) }), [month])
  const toggle = (day: Date) => {
    const key = format(day, 'yyyy-MM-dd')
    if (disabledDates.includes(key)) return
    if (min && key < min) return
    if (max && key > max) return
    onChange(value.includes(key) ? value.filter((d) => d !== key) : [...value, key].sort())
  }
  return (
    <Field label={label} hint="Click days to toggle them. Weekends and disabled dates cannot be picked in this demo.">
      <div className="border rounded p-3">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <strong>{format(month, 'MMMM yyyy')}</strong>
          <div className="btn-group btn-group-sm">
            <button type="button" className="btn btn-outline-secondary" aria-label="Previous month" onClick={() => setMonth((m) => subMonths(m, 1))}>
              <ChevronLeft size={15} />
            </button>
            <button type="button" className="btn btn-outline-secondary" aria-label="Next month" onClick={() => setMonth((m) => addMonths(m, 1))}>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
        <div className="d-grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={`${d}-${i}`} className="text-center text-muted small">
              {d}
            </div>
          ))}
          {days.map((day) => {
            const key = format(day, 'yyyy-MM-dd')
            const disabled = disabledDates.includes(key) || (min !== undefined && key < min) || (max !== undefined && key > max)
            const picked = value.includes(key)
            return (
              <button
                key={key}
                type="button"
                disabled={disabled || !isSameMonth(day, month)}
                className={clsx('btn btn-sm', picked ? 'btn-primary' : 'btn-light')}
                onClick={() => toggle(day)}
                aria-pressed={picked}
                aria-label={format(day, 'EEEE, d MMMM yyyy')}
              >
                {format(day, 'd')}
              </button>
            )
          })}
        </div>
        {value.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mt-2">
            {value.map((date) => (
              <span key={date} className="badge text-bg-primary d-inline-flex align-items-center gap-1">
                {format(new Date(`${date}T00:00:00`), 'd MMM yyyy')}
                <button type="button" className="btn-close btn-close-white p-0" style={{ fontSize: 8 }} aria-label={`Remove ${date}`} onClick={() => onChange(value.filter((d) => d !== date))}>
                  <X size={10} />
                </button>
              </span>
            ))}
            <button type="button" className="btn btn-sm btn-link" onClick={() => onChange([])}>
              Clear
            </button>
          </div>
        )}
      </div>
      <span className="visually-hidden">{isSameDay(new Date(), new Date()) ? '' : ''}</span>
    </Field>
  )
}
