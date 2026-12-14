import type { ExportRow } from '@/lib/api/exports'

export type ReportType = 'users' | 'products' | 'revenue' | 'activity' | 'broadcasts'
export type ReportStatus = 'QUEUED' | 'PROCESSING' | 'READY' | 'FAILED'
export type ReportFormat = 'csv' | 'xlsx' | 'pdf'

export interface ReportJob {
  id: string
  type: ReportType
  title: string
  filters: string
  format: ReportFormat
  status: ReportStatus
  createdAt: number
  rows: ExportRow[]
}

export const REPORT_TYPES: { id: ReportType; title: string; description: string }[] = [
  { id: 'users', title: 'Users report', description: 'Every user with role, status and created date.' },
  { id: 'products', title: 'Products report', description: 'Catalogue with SKU, price, stock and stock value.' },
  { id: 'revenue', title: 'Revenue report', description: 'Monthly revenue for the last 6 months.' },
  { id: 'activity', title: 'Activity / Audit report', description: 'Audit log entries with actor, action and time.' },
  { id: 'broadcasts', title: 'Broadcasts report', description: 'Past broadcasts with audience, channels and status.' },
]

const STORAGE_KEY = 'asb_reports_v1'

/** One sample past report, so the page never opens empty on first run.
    Seeded only when the store has never been written (key absent) — once the
    user removes it, it stays removed. */
const SAMPLE_REPORT: ReportJob = {
  id: 'rep_sample_users',
  type: 'users',
  title: 'Users report',
  filters: 'All dates · All statuses',
  format: 'csv',
  status: 'READY',
  createdAt: Date.now() - 86400000,
  rows: [
    { Name: 'Ava Admin', Email: 'admin@example.com', Roles: 'admin', Status: 'active', Created: '05 Jan 2026' },
    { Name: 'Ben Viewer', Email: 'viewer@example.com', Roles: 'viewer', Status: 'active', Created: '12 Jan 2026' },
    { Name: 'Cara Manager', Email: 'cara@example.com', Roles: 'manager', Status: 'active', Created: '02 Feb 2026' },
  ],
}

function load(): ReportJob[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      save([SAMPLE_REPORT])
      return [SAMPLE_REPORT]
    }
    if (raw) return JSON.parse(raw) as ReportJob[]
  } catch {
    return []
  }
  return []
}

function save(rows: ReportJob[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows.slice(0, 30)))
  } catch {
    // ignore
  }
}

export const reportsMock = {
  list(): ReportJob[] {
    return [...load()].sort((a, b) => b.createdAt - a.createdAt)
  },
  create(type: ReportType, title: string, filters: string, format: ReportFormat, rows: ExportRow[]): ReportJob {
    const job: ReportJob = { id: `rep_${Date.now().toString(36)}`, type, title, filters, format, status: 'QUEUED', createdAt: Date.now(), rows }
    save([job, ...load()])
    return job
  },
  statusOf(job: ReportJob): ReportStatus {
    const elapsed = Date.now() - job.createdAt
    if (elapsed > 1600) return 'READY'
    if (elapsed > 700) return 'PROCESSING'
    return 'QUEUED'
  },
  remove(id: string): void {
    save(load().filter((r) => r.id !== id))
  },
}
