/**
 * "While you were away" — the last-seen timestamp. First visit: null, so
 * everything seeded counts as missed once; after that, only what arrived
 * after the last visit counts. Written when the Dashboard loads.
 */
const KEY = 'asb_last_seen'

export function readLastSeen(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function recordVisit(): void {
  try {
    localStorage.setItem(KEY, new Date().toISOString())
  } catch {
    // ignore
  }
}
