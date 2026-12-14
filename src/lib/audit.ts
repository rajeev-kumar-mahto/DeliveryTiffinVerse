/**
 * Audit log — one shared store for every create/update/delete in the mock.
 * Mock mutations (users, products, broadcasts, API keys, webhooks) call
 * `logAudit()`; the Audit Log page and the ActivityTimeline read from here.
 * Seed rows are the original demo history; new entries persist in
 * localStorage so they survive reloads. When a real API is connected, the
 * audit endpoint is the place for it — see README.
 */
export interface AuditEntry {
  id: string
  actor: string
  action: string
  entity: string
  ip: string
  at: string
}

const STORAGE_KEY = 'asb_audit_log_v1'

export const seedAudit: AuditEntry[] = [
  { id: 'a-01', actor: 'Ava Admin', action: 'Login', entity: 'Session', ip: '203.0.113.12', at: '2026-06-10T10:24:00.000Z' },
  { id: 'a-02', actor: 'Ava Admin', action: 'Create', entity: 'User — Cara Manager', ip: '203.0.113.12', at: '2026-06-10T10:18:00.000Z' },
  { id: 'a-03', actor: 'Dev Editor', action: 'Update', entity: 'Product — USB-C Hub', ip: '198.51.100.44', at: '2026-06-09T15:02:00.000Z' },
  { id: 'a-04', actor: 'Cara Manager', action: 'Update', entity: 'Product — Starter Laptop', ip: '192.0.2.71', at: '2026-06-08T11:40:00.000Z' },
  { id: 'a-05', actor: 'Ava Admin', action: 'Export', entity: 'Users list', ip: '203.0.113.12', at: '2026-06-07T09:12:00.000Z' },
  { id: 'a-06', actor: 'Ben Viewer', action: 'Login', entity: 'Session', ip: '198.51.100.90', at: '2026-06-07T08:55:00.000Z' },
  { id: 'a-07', actor: 'Ava Admin', action: 'Delete', entity: 'Product — Old Keyboard', ip: '203.0.113.12', at: '2026-06-06T17:21:00.000Z' },
  { id: 'a-08', actor: 'Eli Support', action: 'Login', entity: 'Session', ip: '192.0.2.15', at: '2026-06-06T13:05:00.000Z' },
  { id: 'a-09', actor: 'Cara Manager', action: 'Create', entity: 'Product — Wireless Mouse', ip: '192.0.2.71', at: '2026-06-05T12:44:00.000Z' },
  { id: 'a-10', actor: 'Fay Analyst', action: 'Export', entity: 'Products list', ip: '198.51.100.23', at: '2026-06-05T10:31:00.000Z' },
  { id: 'a-11', actor: 'Ava Admin', action: 'Update', entity: 'Settings — Branding', ip: '203.0.113.12', at: '2026-06-04T16:19:00.000Z' },
  { id: 'a-12', actor: 'Dev Editor', action: 'Login', entity: 'Session', ip: '198.51.100.44', at: '2026-06-04T09:47:00.000Z' },
  { id: 'a-13', actor: 'Ben Viewer', action: 'Export', entity: 'Dashboard report', ip: '198.51.100.90', at: '2026-06-03T14:02:00.000Z' },
  { id: 'a-14', actor: 'Ava Admin', action: 'Create', entity: 'Role — Editor', ip: '203.0.113.12', at: '2026-06-03T11:26:00.000Z' },
  { id: 'a-15', actor: 'Eli Support', action: 'Update', entity: 'User — Fay Analyst', ip: '192.0.2.15', at: '2026-06-02T15:58:00.000Z' },
  { id: 'a-16', actor: 'Cara Manager', action: 'Login', entity: 'Session', ip: '192.0.2.71', at: '2026-06-02T09:14:00.000Z' },
  { id: 'a-17', actor: 'Ava Admin', action: 'Delete', entity: 'User — Test Account', ip: '203.0.113.12', at: '2026-06-01T18:33:00.000Z' },
  { id: 'a-18', actor: 'Fay Analyst', action: 'Login', entity: 'Session', ip: '192.0.2.15', at: '2026-06-01T08:20:00.000Z' },
  { id: 'a-19', actor: 'Dev Editor', action: 'Update', entity: 'Product — Monitor 27"', ip: '192.0.2.71', at: '2026-05-30T12:07:00.000Z' },
  { id: 'a-20', actor: 'Ava Admin', action: 'Export', entity: 'Audit log', ip: '203.0.113.12', at: '2026-05-29T10:49:00.000Z' },
  { id: 'a-21', actor: 'Ben Viewer', action: 'Login', entity: 'Session', ip: '198.51.100.90', at: '2026-05-29T08:11:00.000Z' },
  { id: 'a-22', actor: 'Cara Manager', action: 'Create', entity: 'Product — Keyboard', ip: '192.0.2.71', at: '2026-05-28T13:36:00.000Z' },
  { id: 'a-23', actor: 'Eli Support', action: 'Delete', entity: 'Session — old device', ip: '192.0.2.15', at: '2026-05-28T09:52:00.000Z' },
  { id: 'a-24', actor: 'Ava Admin', action: 'Update', entity: 'User — Ben Viewer', ip: '203.0.113.12', at: '2026-05-27T17:08:00.000Z' },
]

function loadStored(): AuditEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as AuditEntry[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function readAudit(): AuditEntry[] {
  return [...loadStored(), ...seedAudit].sort((a, b) => b.at.localeCompare(a.at))
}

export function logAudit(action: string, entity: string, actor = 'Ava Admin'): AuditEntry {
  const entry: AuditEntry = { id: `a-${Date.now()}`, actor, action, entity, ip: '127.0.0.1', at: new Date().toISOString() }
  try {
    const stored = loadStored()
    localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...stored].slice(0, 200)))
  } catch {
    // storage unavailable; entry is dropped
  }
  return entry
}

export function clearAudit(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
