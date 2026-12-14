import { useEffect, useRef, useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'

export function Dropdown({ label, items, variant = 'secondary' }: { label: ReactNode; items: { label: string; onClick: () => void; danger?: boolean }[]; variant?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open ])
  return (
    <div className="dropdown" ref={ref}>
      <button type="button" className={`btn btn-${variant} dropdown-toggle d-inline-flex align-items-center gap-1`} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {label}
        <ChevronDown size={15} />
      </button>
      <ul className={clsx('dropdown-menu', open && 'show')}>
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              className={clsx('dropdown-item', item.danger && 'text-danger')}
              onClick={() => {
                setOpen(false)
                item.onClick()
              }}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Breadcrumbs({ items }: { items: { label: string; url?: string }[] }) {
  return (
    <nav aria-label="breadcrumb">
      <ol className="breadcrumb mb-0">
        {items.map((item, index) => (
          <li key={item.label} className={clsx('breadcrumb-item', index === items.length - 1 && 'active')} aria-current={index === items.length - 1 ? 'page' : undefined}>
            {item.url ? <a href={item.url}>{item.label}</a> : item.label}
          </li>
        ))}
      </ol>
    </nav>
  )
}
