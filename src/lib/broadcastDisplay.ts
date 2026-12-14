import type { Broadcast, BroadcastDisplay } from '@/mocks/broadcastApi'

/**
 * Per-user, per-broadcast display state for banner + full-screen
 * broadcasts (localStorage `asb_broadcast_seen_v1`).
 *
 * - `seen`: the broadcast was shown once and closed — it never auto-shows
 *   again for this user. "Show now" still re-opens it.
 * - `muted`: the user ticked "Don't show this again" — same as seen for
 *   auto-show, plus the detail drawer offers "Allow again" to clear it.
 */
export type BroadcastSeenState = 'seen' | 'muted'

const STORAGE_KEY = 'asb_broadcast_seen_v1'

export function loadSeenState(): Record<string, BroadcastSeenState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return {}
    const out: Record<string, BroadcastSeenState> = {}
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (value === 'seen' || value === 'muted') out[key] = value
    }
    return out
  } catch {
    return {}
  }
}

function saveSeenState(state: Record<string, BroadcastSeenState>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // storage unavailable; the state still applies for this session
  }
}

export function broadcastSeenState(id: string): BroadcastSeenState | null {
  return loadSeenState()[id] ?? null
}

export function markBroadcastSeen(id: string): void {
  const state = loadSeenState()
  if (state[id] === 'muted') return
  state[id] = 'seen'
  saveSeenState(state)
}

export function markBroadcastMuted(id: string): void {
  const state = loadSeenState()
  state[id] = 'muted'
  saveSeenState(state)
}

export function clearBroadcastSeen(id: string): void {
  const state = loadSeenState()
  delete state[id]
  saveSeenState(state)
}

/** A broadcast targets a user when the audience list (computed at send
  time) contains their id. */
export function isBroadcastTargeted(
  broadcast: Broadcast,
  userId: string,
): boolean {
  return broadcast.userIds.includes(userId)
}

/**
 * The next broadcast that should auto-show for this user in the given
 * display mode: newest SENT one, targeted at the user, never shown or
 * muted before. Returns null when there is nothing to show.
 */
export function nextUnseenBroadcast(
  broadcasts: Broadcast[],
  userId: string,
  display: BroadcastDisplay,
): Broadcast | null {
  const seen = loadSeenState()
  const candidates = broadcasts
    .filter(
      (b) =>
        b.status === 'SENT' &&
        b.display === display &&
        isBroadcastTargeted(b, userId) &&
        !seen[b.id],
    )
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt))
  return candidates[0] ?? null
}
