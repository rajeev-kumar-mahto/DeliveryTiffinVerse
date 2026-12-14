import { logAudit } from '@/lib/audit'

export interface Session {
  id: string
  device: 'desktop' | 'mobile' | 'tablet'
  deviceLabel: string
  browser: string
  ip: string
  location: string
  lastActive: string
  current: boolean
}

const STORAGE_KEY = 'asb_sessions_v1'

const seedSessions: Session[] = [
  { id: 's-1', device: 'desktop', deviceLabel: 'MacBook Pro — macOS', browser: 'Chrome 126', ip: '203.0.113.12', location: 'Mumbai, India', lastActive: '2026-06-10T10:24:00.000Z', current: true },
  { id: 's-2', device: 'mobile', deviceLabel: 'iPhone 15 — iOS 18', browser: 'Safari', ip: '198.51.100.44', location: 'Mumbai, India', lastActive: '2026-06-09T18:40:00.000Z', current: false },
  { id: 's-3', device: 'desktop', deviceLabel: 'Windows PC — Windows 11', browser: 'Edge 126', ip: '192.0.2.71', location: 'Delhi, India', lastActive: '2026-06-08T09:15:00.000Z', current: false },
  { id: 's-4', device: 'tablet', deviceLabel: 'iPad Air — iPadOS 18', browser: 'Safari', ip: '198.51.100.90', location: 'Bengaluru, India', lastActive: '2026-06-05T21:03:00.000Z', current: false },
]

function load(): Session[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Session[]
  } catch {
    // fall through to seed
  }
  return seedSessions
}

function save(rows: Session[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
  } catch {
    // ignore
  }
}

export const sessionsMock = {
  list(): Session[] {
    return load()
  },
  revoke(id: string): Session[] {
    const found = load().find((s) => s.id === id)
    const next = load().filter((s) => s.id !== id)
    save(next)
    if (found) logAudit('Update', `Session revoked — ${found.deviceLabel}`)
    return next
  },
  revokeAllOthers(): Session[] {
    const next = load().filter((s) => s.current)
    save(next)
    logAudit('Update', 'All other sessions revoked')
    return next
  },
}
