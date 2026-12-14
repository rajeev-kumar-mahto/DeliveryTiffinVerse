import { useState, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import clsx from 'clsx'
import { Search, X } from 'lucide-react'
import { Field } from '@/components/ui/Modal'

type FieldProps = { label: string; error?: string; hint?: string; required?: boolean }

export function TextInput({ label, error, hint, required, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} error={error} hint={hint} required={required}>
      <input className={clsx('form-control', error && 'is-invalid')} {...props} />
    </Field>
  )
}

export function TextareaField({ label, error, hint, required, ...props }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} error={error} hint={hint} required={required}>
      <textarea className={clsx('form-control', error && 'is-invalid')} rows={3} {...props} />
    </Field>
  )
}

export function SelectField({ label, error, hint, required, options, ...props }: FieldProps & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  return (
    <Field label={label} error={error} hint={hint} required={required}>
      <select className={clsx('form-select', error && 'is-invalid')} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function CheckboxField({ label, error, ...props }: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="form-check mb-3">
      <input type="checkbox" className={clsx('form-check-input', error && 'is-invalid')} {...props} />
      <label className="form-check-label" htmlFor={props.id}>
        {label}
      </label>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  )
}

export function RadioGroupField({ label, error, options, name, value, onChange }: { label: string; error?: string; options: { value: string; label: string }[]; name: string; value: string; onChange: (value: string) => void }) {
  return (
    <Field label={label} error={error}>
      {options.map((option) => (
        <div className="form-check" key={option.value}>
          <input type="radio" className="form-check-input" name={name} id={`${name}-${option.value}`} checked={value === option.value} onChange={() => onChange(option.value)} />
          <label className="form-check-label" htmlFor={`${name}-${option.value}`}>
            {option.label}
          </label>
        </div>
      ))}
    </Field>
  )
}

export function SwitchField({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: string }) {
  return (
    <div className="form-check form-switch mb-3">
      <input type="checkbox" className="form-check-input" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} aria-label={label} />
      <label className="form-check-label">{label}</label>
      {hint && <div className="form-text">{hint}</div>}
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <div className="input-group">
      <span className="input-group-text">
        <Search size={16} />
      </span>
      <input className="form-control" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label="Search" />
      {value && (
        <button type="button" className="btn btn-outline-secondary" aria-label="Clear search" onClick={() => onChange('')}>
          <X size={16} />
        </button>
      )}
    </div>
  )
}

export type DatePickerVariant = 'date' | 'month' | 'year' | 'time' | 'datetime' | 'range'

const inputType: Record<Exclude<DatePickerVariant, 'range' | 'year'>, string> = { date: 'date', month: 'month', time: 'time', datetime: 'datetime-local' }

export function DatePicker({ label, variant, value, onChange, error }: { label: string; variant: DatePickerVariant; value: string; onChange: (value: string) => void; error?: string }) {
  if (variant === 'range') {
    const [from, to] = value.split('..')
    return (
      <Field label={label} error={error} hint="Pick a start and end date.">
        <div className="d-flex align-items-center gap-2">
          <input type="date" className="form-control" style={{ minWidth: 0 }} value={from ?? ''} onChange={(event) => onChange(`${event.target.value}..${to ?? ''}`)} aria-label="Start date" />
          <span className="text-muted">→</span>
          <input type="date" className="form-control" style={{ minWidth: 0 }} value={to ?? ''} onChange={(event) => onChange(`${from ?? ''}..${event.target.value}`)} aria-label="End date" />
        </div>
      </Field>
    )
  }
  if (variant === 'year') {
    return (
      <Field label={label} error={error}>
        <input type="number" className="form-control" min={1900} max={2100} value={value} onChange={(event) => onChange(event.target.value)} placeholder="2026" aria-label="Year" />
      </Field>
    )
  }
  return (
    <Field label={label} error={error}>
      <input type={inputType[variant]} className="form-control" value={value} onChange={(event) => onChange(event.target.value)} />
    </Field>
  )
}

export type MaskKind = 'phone' | 'date' | 'currency' | 'card'

function applyMask(kind: MaskKind, raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (kind === 'phone') {
    const d = digits.slice(0, 10)
    if (d.length <= 3) return d
    if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  }
  if (kind === 'date') {
    const d = digits.slice(0, 8)
    if (d.length <= 2) return d
    if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`
    return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`
  }
  if (kind === 'card') {
    return digits.slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
  }
  const d = digits.slice(0, 9)
  if (!d) return ''
  const amount = (Number(d) / 100).toFixed(2)
  return `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
}

export function MaskedInput({ label, kind, value, onChange, error }: { label: string; kind: MaskKind; value: string; onChange: (value: string) => void; error?: string }) {
  return (
    <Field label={label} error={error} hint={kind === 'phone' ? 'Format: (555) 123-4567' : kind === 'date' ? 'Format: DD/MM/YYYY' : kind === 'card' ? '16 digits, grouped by 4' : 'Type digits — formatted as currency.'}>
      <input className={clsx('form-control', error && 'is-invalid')} value={value} inputMode="numeric" onChange={(event) => onChange(applyMask(kind, event.target.value))} placeholder={kind === 'phone' ? '(555) 123-4567' : kind === 'date' ? 'DD/MM/YYYY' : kind === 'card' ? '4242 4242 4242 4242' : '$0.00'} />
    </Field>
  )
}

export function MultiSelect({ label, options, value, onChange, placeholder = 'Type and press Enter to add…' }: { label: string; options: string[]; value: string[]; onChange: (value: string[]) => void; placeholder?: string }) {
  const [query, setQuery] = useState('')
  const suggestions = options.filter((option) => option.toLowerCase().includes(query.toLowerCase()) && !value.includes(option))
  const add = (tag: string) => {
    const clean = tag.trim()
    if (clean && !value.includes(clean)) onChange([...value, clean])
    setQuery('')
  }
  return (
    <Field label={label} hint="Pick from the list or type a new tag and press Enter.">
      <div className="form-control d-flex flex-wrap gap-1 align-items-center" style={{ minHeight: 38 }}>
        {value.map((tag) => (
          <span key={tag} className="badge text-bg-primary d-inline-flex align-items-center gap-1">
            {tag}
            <button type="button" className="btn-close btn-close-white p-0" style={{ fontSize: 9 }} aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((v) => v !== tag))} />
          </span>
        ))}
        <input
          className="border-0 flex-grow-1"
          style={{ outline: 'none', minWidth: 120 }}
          value={query}
          placeholder={value.length === 0 ? placeholder : ''}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              add(query)
            }
          }}
          aria-label={label}
        />
      </div>
      {query && suggestions.length > 0 && (
        <div className="list-group mt-1">
          {suggestions.map((option) => (
            <button key={option} type="button" className="list-group-item list-group-item-action py-1" onClick={() => add(option)}>
              {option}
            </button>
          ))}
        </div>
      )}
    </Field>
  )
}
