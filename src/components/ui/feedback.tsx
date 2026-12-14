import { useState, type ReactNode } from 'react'
import { AlertTriangle, Check, CheckCircle2, Info, XCircle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import clsx from 'clsx'

export type AlertTone = 'primary' | 'success' | 'warning' | 'danger' | 'info'

export function Alert({ tone = 'info', title, children, dismissible, onDismiss }: { tone?: AlertTone; title?: string; children: ReactNode; dismissible?: boolean; onDismiss?: () => void }) {
  const [visible, setVisible] = useState(true)
  if (!visible) return null
  return (
    <div className={`alert alert-${tone} alert-dismissible`} role="alert">
      {title && <h4 className="alert-heading">{title}</h4>}
      <div>{children}</div>
      {dismissible && (
        <button
          type="button"
          className="btn-close"
          aria-label="Dismiss"
          onClick={() => {
            setVisible(false)
            onDismiss?.()
          }}
        />
      )}
    </div>
  )
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [show, setShow] = useState(false)
  return (
    <span className="position-relative d-inline-block" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} onFocus={() => setShow(true)} onBlur={() => setShow(false)}>
      {children}
      {show && (
        <span className="position-absolute bottom-100 start-50 translate-middle-x mb-1 px-2 py-1 bg-dark text-white rounded small text-nowrap" role="tooltip" style={{ zIndex: 1080 }}>
          {label}
        </span>
      )}
    </span>
  )
}

export function Popover({ title, content, children }: { title: string; content: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="position-relative d-inline-block">
      <span onClick={() => setOpen((value) => !value)}>{children}</span>
      {open && (
        <>
          <span className="position-fixed top-0 start-0 w-100 h-100" style={{ zIndex: 1070 }} onClick={() => setOpen(false)} aria-hidden="true" />
          <span className="position-absolute bottom-100 start-0 mb-2 card shadow-sm p-3" role="dialog" style={{ zIndex: 1080, minWidth: 220 }}>
            <strong className="d-block mb-1">{title}</strong>
            <span className="small text-muted">{content}</span>
          </span>
        </>
      )}
    </span>
  )
}

export function Tabs({ tabs, initial, variant = "tabs" }: { tabs: { id: string; label: string; content: ReactNode }[]; initial?: string; variant?: "tabs" | "pills" | "underline" }) {
  const [active, setActive] = useState(initial ?? tabs[0]?.id ?? '')
  const current = tabs.find((tab) => tab.id === active)
  return (
    <div>
      <ul className={clsx('nav', variant === 'pills' ? 'nav-pills' : variant === 'underline' ? 'nav-underline' : 'nav-tabs')} role="tablist">
        {tabs.map((tab) => (
          <li className="nav-item" key={tab.id}>
            <button type="button" className={clsx('nav-link', tab.id === active && 'active')} role="tab" aria-selected={tab.id === active} onClick={() => setActive(tab.id)}>
              {tab.label}
            </button>
          </li>
        ))}
      </ul>
      <div className="py-3">{current?.content}</div>
    </div>
  )
}

export function Accordion({ items }: { items: { id: string; title: string; content: ReactNode }[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)
  return (
    <div className="accordion">
      {items.map((item) => (
        <div className="accordion-item" key={item.id}>
          <h2 className="accordion-header">
            <button type="button" className={clsx('accordion-button', openId !== item.id && 'collapsed')} aria-expanded={openId === item.id} onClick={() => setOpenId(openId === item.id ? null : item.id)}>
              {item.title}
            </button>
          </h2>
          <div className={clsx('accordion-collapse collapse', openId === item.id && 'show')}>
            <div className="accordion-body">{item.content}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export interface TimelineItem {
  id: string
  title: string
  description?: string
  at: string
  tone?: string
  /** Optional icon shown in the node circle instead of a plain dot. */
  icon?: LucideIcon
  /** Order-tracking state: done (green check), current (charcoal ring),
      upcoming (muted). Defaults to plain. */
  status?: 'done' | 'current' | 'upcoming'
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ul className="list-unstyled mb-0">
      {items.map((item, index) => {
        const Icon = item.icon
        const isCurrent = item.status === 'current'
        const isDone = item.status === 'done'
        /* Icon / status items get a 32px node circle; plain items keep the
           original 16px dot so existing timelines look unchanged. */
        const big = Boolean(Icon || item.status)
        return (
          <li key={item.id} className="d-flex gap-3 position-relative pb-3">
            {index < items.length - 1 && <span className="position-absolute top-0 bottom-0 bg-border" style={{ left: big ? 15 : 7, width: 2 }} aria-hidden="true" />}
            <span
              className={clsx(
                'rounded-circle flex-shrink-0 d-inline-flex align-items-center justify-content-center',
                isDone ? 'bg-success text-white' : isCurrent ? 'bg-primary text-white' : item.tone ? `bg-${item.tone} text-white` : 'bg-primary text-white',
              )}
              style={{ width: big ? 32 : 16, height: big ? 32 : 16, marginTop: big ? 0 : 4, zIndex: 1, boxShadow: isCurrent ? '0 0 0 4px rgb(31 41 55 / 0.18)' : undefined }}
            >
              {isDone ? <Check size={16} /> : Icon ? <Icon size={16} /> : null}
            </span>
            <div className={clsx(item.status === 'upcoming' && 'opacity-50')}>
              <strong className="d-block">{item.title}</strong>
              {item.description && <span className="text-muted small d-block">{item.description}</span>}
              <span className="text-muted small">{item.at}</span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

const CALLOUT_ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
} as const;

/** Callout — flat banner with a left icon column and no dismiss button.
 * Distinct from Alert: no heading slot, no dismiss, icon-led. */
export function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  children: ReactNode;
}) {
  const Icon = CALLOUT_ICONS[tone];
  return (
    <div
      className={clsx(
        'd-flex gap-3 p-3 rounded border',
        `border-${tone}`,
        `bg-${tone}-subtle`,
      )}
      role="status"
    >
      <span className={`text-${tone} flex-shrink-0 mt-1`} aria-hidden="true">
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        {title && <strong className="d-block mb-1">{title}</strong>}
        <div className="small">{children}</div>
      </div>
    </div>
  );
}

/** Keyboard-key chip, same look as the <kbd> chips in ShortcutKeys. */
export function Kbd({ children }: { children: ReactNode }) {
  return <kbd>{children}</kbd>;
}
