import { useEffect, useRef, useState } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { useUiStore, type Toast } from '@/lib/store/ui'
import { playNotificationChime } from '@/lib/sound'

/* White cards, charcoal text — ONLY the icon identifies the type
   (green check / red alert / blue info / amber warning). No tinted
   background, no coloured edge, no teal anywhere.
   Deck: newest on top, older toasts overlap underneath it and peek out
   below; hover / focus / tap expands the stack to full spacing. */
const ICON: Record<
  Toast['variant'],
  { Icon: typeof CheckCircle2; color: string; label: string }
> = {
  success: { Icon: CheckCircle2, color: '#16A34A', label: 'Success' },
  danger: { Icon: AlertCircle, color: '#DC2626', label: 'Error' },
  info: { Icon: Info, color: '#2563EB', label: 'Info' },
  warning: { Icon: AlertTriangle, color: '#D97706', label: 'Warning' },
}

export function Toasts() {
  const toasts = useUiStore((state) => state.toasts)
  const dismissToast = useUiStore((state) => state.dismissToast)
  const soundOn = useUiStore((state) => state.notificationSound)
  const seenIds = useRef(new Set<number>())
  // Tap toggles the deck open on touch devices, where hover does not exist.
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const fresh = toasts.filter((t) => !seenIds.current.has(t.id))
    for (const t of fresh) seenIds.current.add(t.id)
    if (fresh.length > 0 && soundOn) playNotificationChime()
    // Prune ids of dismissed toasts so the set does not grow unboundedly.
    const live = new Set(toasts.map((t) => t.id))
    for (const id of seenIds.current) {
      if (!live.has(id)) seenIds.current.delete(id)
    }
    if (toasts.length === 0) setPinned(false)
  }, [toasts, soundOn])
  // Newest first: the newest toast is the top card of the deck.
  const ordered = [...toasts].reverse()
  return (
    <div
      className={`asb-toast-stack${pinned ? ' asb-toast-stack-pinned' : ''}`}
      aria-live="polite"
      role="group"
      tabIndex={0}
      aria-label={
        toasts.length > 1
          ? `${toasts.length} notifications — hover or tap to expand`
          : 'Notifications'
      }
      onClick={(event) => {
        // Close buttons dismiss; a tap anywhere else toggles the deck.
        if ((event.target as HTMLElement).closest('.btn-close')) return
        if (toasts.length > 1) setPinned((prev) => !prev)
      }}
    >
      {ordered.map((toast, index) => {
        const { Icon, color, label } = ICON[toast.variant]
        return (
          <div
            key={toast.id}
            className="asb-toast toast show"
            role="alert"
            style={{ zIndex: ordered.length - index }}
          >
            <span className="asb-toast-icon flex-shrink-0" aria-hidden="true">
              <Icon size={20} color={color} />
              <span className="visually-hidden">{label}</span>
            </span>
            <div className="flex-grow-1 min-w-0">
              <strong className="d-block text-truncate">{toast.title}</strong>
              {toast.message && (
                <div className="asb-toast-message text-muted small">
                  {toast.message}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn-close flex-shrink-0"
              aria-label="Close notification"
              onClick={() => dismissToast(toast.id)}
            />
          </div>
        )
      })}
    </div>
  )
}
