import clsx from 'clsx'
import { initials } from '@/lib/utils/format'
import { ProgressBar, type ProgressTone } from '@/components/ui/ProgressBar'

export function Avatar({ name, color = 'var(--tblr-primary)', size = 36, src, soft }: { name: string; color?: string; size?: number; src?: string; soft?: boolean }) {
  if (src) return <img src={src} alt={name} className="rounded-circle object-fit-cover flex-shrink-0" width={size} height={size} />
  if (soft) {
    // Small, quiet avatar: a soft tint of the contact colour with darker
    // initials — never a big saturated circle.
    return (
      <span
        className="asb-avatar"
        style={{
          backgroundColor: `color-mix(in srgb, ${color} 13%, var(--bs-body-bg))`,
          color,
          width: size,
          height: size,
          fontSize: size * 0.36,
        }}
      >
        {initials(name)}
      </span>
    )
  }
  return (
    <span className="asb-avatar" style={{ backgroundColor: color, width: size, height: size, fontSize: size * 0.36 }}>
      {initials(name)}
    </span>
  )
}

export function Badge({ tone = 'primary', children }: { tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary'; children: React.ReactNode }) {
  return <span className={`badge text-bg-${tone}`}>{children}</span>
}

export function Progress({ value, tone = 'primary', label }: { value: number; tone?: ProgressTone; label?: string }) {
  return <ProgressBar value={value} tone={tone} label={label} showPercent={Boolean(label)} />
}

export function Skeleton({ className, height = 16 }: { className?: string; height?: number }) {
  return <div className={clsx('placeholder rounded', className)} style={{ height, width: '100%' }} aria-hidden="true" />
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <span className="d-inline-flex align-items-center gap-2 text-muted" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}
