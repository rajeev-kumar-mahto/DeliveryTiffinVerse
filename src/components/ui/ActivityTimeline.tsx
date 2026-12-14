import { useMemo, useState } from 'react'
import { Bell, Eye, KeyRound, LogIn, Megaphone, Pencil, Plus, Trash2, Webhook } from 'lucide-react'
import type { AuditEntry } from '../../lib/audit'

export function relativeTime(iso: string): string {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

export function actionIcon(action: string) {
  const Icon =
    action === 'Create'
      ? Plus
      : action === 'Update'
        ? Pencil
        : action === 'Delete'
          ? Trash2
          : action === 'Login'
            ? LogIn
            : action === 'Export'
              ? Eye
              : action === 'Send'
                ? Megaphone
                : action === 'Revoke'
                  ? KeyRound
                  : action === 'Test' || action === 'Create webhook'
                    ? Webhook
                    : Bell
  const tone =
    action === 'Create'
      ? 'text-bg-success'
      : action === 'Delete' || action === 'Revoke'
        ? 'text-bg-danger'
        : action === 'Update'
          ? 'text-bg-warning'
          : action === 'Send'
            ? 'text-bg-primary'
            : 'text-bg-secondary'
  return (
    <span className={`avatar avatar-sm rounded-circle ${tone}`} aria-hidden="true">
      <Icon size={16} />
    </span>
  )
}

/** ActivityTimeline — filterable feed of audit entries; newest items animate in at the top. */
export function ActivityTimeline({ items, filterable = true, limit }: { items: AuditEntry[]; filterable?: boolean; limit?: number }) {
  const [actionFilter, setActionFilter] = useState('All')
  const actions = useMemo(() => ['All', ...Array.from(new Set(items.map((i) => i.action)))], [items])
  const shown = useMemo(() => {
    const filtered = actionFilter === 'All' ? items : items.filter((i) => i.action === actionFilter)
    return limit ? filtered.slice(0, limit) : filtered
  }, [items, actionFilter, limit])
  if (items.length === 0) return <p className="text-muted mb-0">No activity yet — create, update or delete something and it will appear here.</p>
  return (
    <div>
      {filterable && actions.length > 2 && (
        <div className="d-flex flex-wrap gap-1 mb-3" role="group" aria-label="Filter activity by action">
          {actions.map((action) => (
            <button key={action} type="button" className={`btn btn-sm ${actionFilter === action ? 'btn-primary' : 'btn-outline-secondary'}`} aria-pressed={actionFilter === action} onClick={() => setActionFilter(action)}>
              {action}
            </button>
          ))}
        </div>
      )}
      <ul className="list-group list-group-flush">
        {shown.map((item, index) => (
          <li key={item.id} className="list-group-item px-0 d-flex gap-3 asb-activity-item" style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}>
            {actionIcon(item.action)}
            <div className="min-w-0 flex-grow-1">
              <div className="d-flex justify-content-between gap-2">
                <span className="fw-semibold text-truncate">{item.actor}</span>
                <span className="text-muted small flex-shrink-0">{relativeTime(item.at)}</span>
              </div>
              <div className="text-muted small">
                {item.action} {item.entity}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** ActivityFeed — card wrapper for the timeline, for the Dashboard and the Components page. */
export function ActivityFeed({ items, limit = 6, title = 'Recent activity' }: { items: AuditEntry[]; limit?: number; title?: string }) {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h3 className="card-title">{title}</h3>
        <a href="/audit-log" className="btn btn-sm btn-outline-secondary">
          View all
        </a>
      </div>
      <div className="card-body">
        <ActivityTimeline items={items} filterable={false} limit={limit} />
      </div>
    </div>
  )
}
