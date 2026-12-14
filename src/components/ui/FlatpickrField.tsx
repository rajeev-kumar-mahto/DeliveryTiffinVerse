import { useEffect, useRef } from 'react'
import flatpickr from 'flatpickr'
import 'flatpickr/dist/flatpickr.min.css'
import { Field } from '@/components/ui/Modal'

export type FlatpickrMode = 'single' | 'range' | 'time'

export function FlatpickrField({ label, mode, value, onChange, error }: { label: string; mode: FlatpickrMode; value: string; onChange: (value: string) => void; error?: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const valueRef = useRef(value)
  useEffect(() => {
    valueRef.current = value
  }, [value])

  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    const instance = flatpickr(input, {
      mode: mode === 'range' ? 'range' : 'single',
      enableTime: mode === 'time',
      noCalendar: mode === 'time',
      dateFormat: mode === 'time' ? 'H:i' : 'Y-m-d',
      defaultDate: valueRef.current || undefined,
      onChange: (dates) => {
        if (mode === 'range') onChange(dates.map((date) => date.toISOString().slice(0, 10)).join('..'))
        else if (dates[0]) onChange(mode === 'time' ? dates[0].toTimeString().slice(0, 5) : dates[0].toISOString().slice(0, 10))
      },
    })
    return () => instance.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  return (
    <Field label={label} error={error}>
      <input ref={inputRef} className="form-control" placeholder={mode === 'range' ? 'Pick a date range…' : mode === 'time' ? 'Pick a time…' : 'Pick a date…'} readOnly />
    </Field>
  )
}
