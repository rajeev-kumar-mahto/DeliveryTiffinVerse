import { useOnlineStatus } from '@/lib/pwa'

export function OfflineIndicator() {
  const online = useOnlineStatus()

  if (online) return null

  return (
    <span className="badge bg-warning text-dark" role="status">
      Offline &mdash; changes won&rsquo;t save
    </span>
  )
}
