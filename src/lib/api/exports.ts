import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { isApiMode, request } from '@/lib/api/client'

export type ExportFormat = 'csv' | 'xlsx' | 'pdf' | 'print'
export type ExportStatus = 'QUEUED' | 'PROCESSING' | 'READY' | 'FAILED'

export interface ExportRow {
  [key: string]: string | number | undefined
}

export function buildCsv(rows: ExportRow[]): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0]!)
  const escape = (value: string | number | undefined) => {
    const text = value === undefined ? '' : String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return [headers.join(','), ...rows.map((row) => headers.map((h) => escape(row[h])).join(','))].join('\n')
}

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

function buildXlsxBytes(rows: ExportRow[]): Uint8Array<ArrayBuffer> {
  const sheet = XLSX.utils.json_to_sheet(rows)
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Export')
  return new Uint8Array(XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer)
}

export function buildXlsx(rows: ExportRow[]): Blob {
  return new Blob([buildXlsxBytes(rows)], { type: XLSX_MIME })
}

function renderPdf(rows: ExportRow[], title: string): jsPDF {
  const doc = new jsPDF()
  doc.setFontSize(14)
  doc.text(title, 14, 16)
  if (rows.length === 0) {
    doc.setFontSize(11)
    doc.text('No rows match the current filters.', 14, 28)
    return doc
  }
  const headers = Object.keys(rows[0]!)
  const widths = headers.map(() => 170 / headers.length)
  let y = 28
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  headers.forEach((header, i) => doc.text(header, 14 + widths.slice(0, i).reduce((a, b) => a + b, 0), y))
  doc.setFont('helvetica', 'normal')
  y += 8
  for (const row of rows) {
    if (y > 270) {
      doc.addPage()
      y = 20
    }
    headers.forEach((header, i) => {
      const text = String(row[header] ?? '').slice(0, 28)
      doc.text(text, 14 + widths.slice(0, i).reduce((a, b) => a + b, 0), y)
    })
    y += 7
  }
  return doc
}

export function buildPdf(rows: ExportRow[], title: string): Blob {
  return new Blob([renderPdf(rows, title).output('arraybuffer') as ArrayBuffer], { type: 'application/pdf' })
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 8192
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  return btoa(binary)
}

interface BuiltFile {
  blob: Blob | null
  filename: string
  mime: string
  base64: string | null
  size: number
}

/** Build the file for a format exactly once: the Blob for the immediate
    download plus its base64 form so the Export Centre can offer the same
    file again later. Print produces no file. */
function buildFileData(format: ExportFormat, rows: ExportRow[], filename: string): BuiltFile {
  if (format === 'csv') {
    const bytes = new TextEncoder().encode(buildCsv(rows))
    return { blob: new Blob([bytes], { type: 'text/csv' }), filename: `${filename}.csv`, mime: 'text/csv', base64: bytesToBase64(bytes), size: bytes.length }
  }
  if (format === 'xlsx') {
    const bytes = buildXlsxBytes(rows)
    return { blob: new Blob([bytes], { type: XLSX_MIME }), filename: `${filename}.xlsx`, mime: XLSX_MIME, base64: bytesToBase64(bytes), size: bytes.length }
  }
  if (format === 'pdf') {
    const bytes = new Uint8Array(renderPdf(rows, filename).output('arraybuffer') as ArrayBuffer)
    return { blob: new Blob([bytes], { type: 'application/pdf' }), filename: `${filename}.pdf`, mime: 'application/pdf', base64: bytesToBase64(bytes), size: bytes.length }
  }
  return { blob: null, filename, mime: '', base64: null, size: 0 }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function printRows(rows: ExportRow[], title: string): void {
  const win = window.open('', '_blank', 'width=900,height=700')
  if (!win) return
  const headers = rows.length > 0 ? Object.keys(rows[0]!) : []
  win.document.write(`<html><head><title>${title}</title><style>body{font-family:sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:6px;text-align:left}</style></head><body><h2>${title}</h2><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${headers.map((h) => `<td>${row[h] ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`)
  win.document.close()
  win.focus()
  win.print()
}

function fileFor(format: ExportFormat, rows: ExportRow[], filename: string): void {
  const file = buildFileData(format, rows, filename)
  if (file.blob) downloadBlob(file.blob, file.filename)
  else printRows(rows, filename)
}

export interface ExportJob {
  id: string
  status: ExportStatus
  format: ExportFormat
  filename: string
  createdAt: number
}

const jobs = new Map<string, ExportJob>()

/** Built files for this session, keyed by export record id, so a READY
    export can be downloaded again from the Export Centre without rebuilding. */
const exportBlobs = new Map<string, { blob: Blob; filename: string }>()

export function useExportJob() {
  const [jobId, setJobId] = useState<string | null>(null)
  const rowsRef = useRef<ExportRow[]>([])
  const formatRef = useRef<ExportFormat>('csv')
  const filenameRef = useRef('export')

  const jobQuery = useQuery({
    queryKey: ['export-job', jobId],
    queryFn: async (): Promise<ExportJob> => {
      if (!jobId) throw new Error('No export job.')
      if (isApiMode()) return request('get', `/api/v1/exports/${jobId}`)
      const job = jobs.get(jobId)
      if (!job) throw new Error('Export job not found.')
      const elapsed = Date.now() - job.createdAt
      const status: ExportStatus = elapsed > 1400 ? 'READY' : elapsed > 600 ? 'PROCESSING' : 'QUEUED'
      return { ...job, status }
    },
    enabled: Boolean(jobId),
    refetchInterval: (query) => (query.state.data?.status === 'READY' || query.state.data?.status === 'FAILED' ? false : 400),
  })

  const start = (format: ExportFormat, rows: ExportRow[], filename: string, source?: string) => {
    rowsRef.current = rows
    formatRef.current = format
    filenameRef.current = filename
    const resolvedSource = source ?? exportSourceForPath(typeof window === 'undefined' ? '' : window.location.pathname)
    if (isApiMode()) {
      void request<{ id: string }>('post', '/api/v1/exports', { format, filename }).then((result) => setJobId(result.id))
      registerExport({ filename: format === 'print' ? filename : `${filename}.${format}`, source: resolvedSource, format, size: 0 })
      return
    }
    const id = `exp_${Date.now().toString(36)}`
    jobs.set(id, { id, status: 'QUEUED', format, filename, createdAt: Date.now() })
    const file = buildFileData(format, rows, filename)
    if (file.blob) exportBlobs.set(id, { blob: file.blob, filename: file.filename })
    registerExport({
      id,
      filename: file.filename,
      source: resolvedSource,
      format,
      size: file.size,
      payload: file.base64 && file.base64.length <= EXPORTS_MAX_PAYLOAD_CHARS ? { mime: file.mime, data: file.base64 } : null,
    })
    setJobId(id)
  }

  const download = () => {
    if (jobQuery.data?.status === 'READY') {
      const cached = jobId ? exportBlobs.get(jobId) : undefined
      if (cached) downloadBlob(cached.blob, cached.filename)
      else fileFor(formatRef.current, rowsRef.current, filenameRef.current)
    }
  }

  const reset = () => setJobId(null)

  return { job: jobQuery.data ?? null, isPolling: jobQuery.isFetching, start, download, reset }
}

/* ------------------------------------------------------------------ */
/* Export Centre registry — every export the app produces, in one place */
/* ------------------------------------------------------------------ */

/**
 * Local registry behind the Export Centre (/exports). Every export started
 * through `useExportJob` — i.e. every `ExportMenu` in the app (Users,
 * Products, Audit Log, Files, Roles, Components demo) — registers here
 * automatically, with its source derived from the current route. Direct
 * download handlers (Reports, Email) can call `registerExport()` with
 * their own rows. Records persist in localStorage so the centre survives
 * reloads; the file bytes ride along (base64, capped) so READY exports
 * can be downloaded again. In API mode there is no local file, so those
 * records carry no payload and re-download falls back to the server job.
 */
export const EXPORTS_STORAGE_KEY = 'asb_exports_v1'
export const EXPORTS_CHANGED_EVENT = 'asb:exports-changed'
const EXPORTS_MAX_STORED = 100
export const EXPORTS_MAX_PAYLOAD_CHARS = 250_000

export interface ExportPayload {
  mime: string
  /** Base64 file bytes. */
  data: string
}

export interface ExportRecord {
  id: string
  filename: string
  source: string
  format: ExportFormat
  status: ExportStatus
  createdAt: number
  size: number
  payload?: ExportPayload | null
  error?: string
}

const EXPORT_SOURCE_BY_PATH: Record<string, string> = {
  '/users': 'Users',
  '/products': 'Products',
  '/reports': 'Reports',
  '/audit-log': 'Audit Log',
  '/broadcast': 'Broadcast',
  '/files': 'Files',
  '/roles': 'Roles & Permissions',
  '/email': 'Email',
  '/dashboard': 'Dashboard',
  '/components': 'Components',
}

export function exportSourceForPath(pathname: string): string {
  for (const [path, label] of Object.entries(EXPORT_SOURCE_BY_PATH)) {
    if (pathname === path || pathname.startsWith(`${path}/`)) return label
  }
  return 'Other'
}

/** Mock generation clock, shared with `useExportJob`: a fresh export is
    QUEUED, moves to PROCESSING after 600 ms and is READY after 1400 ms.
    FAILED is terminal until retried. */
export function deriveExportStatus(record: ExportRecord, now = Date.now()): ExportStatus {
  if (record.status === 'FAILED') return 'FAILED'
  const elapsed = now - record.createdAt
  if (elapsed > 1400) return 'READY'
  if (elapsed > 600) return 'PROCESSING'
  return 'QUEUED'
}

export function formatExportSize(bytes: number): string {
  if (bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function notifyExportsChanged(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EXPORTS_CHANGED_EVENT))
}

function saveExportRecords(records: ExportRecord[]): void {
  try {
    localStorage.setItem(EXPORTS_STORAGE_KEY, JSON.stringify(records))
  } catch {
    // Storage full or unavailable: the centre still works in-memory for
    // this session, it just won't survive a reload.
  }
  notifyExportsChanged()
}

function seedRows(source: string): ExportRow[] {
  if (source === 'Products') {
    return [
      { Product: 'USB-C Hub', SKU: 'PRD-001', Price: 29, Stock: 148 },
      { Product: 'Wireless Mouse', SKU: 'PRD-002', Price: 19, Stock: 320 },
      { Product: 'Starter Laptop', SKU: 'PRD-003', Price: 899, Stock: 42 },
    ]
  }
  if (source === 'Reports') {
    return [
      { Month: 'October 2026', Revenue: 184200, Orders: 412 },
      { Month: 'September 2026', Revenue: 171050, Orders: 388 },
      { Month: 'August 2026', Revenue: 159300, Orders: 361 },
    ]
  }
  if (source === 'Audit Log') {
    return [
      { Time: '25 Nov 2026, 09:12', Actor: 'Ava Admin', Action: 'Export', Entity: 'Users list' },
      { Time: '24 Nov 2026, 15:02', Actor: 'Dev Editor', Action: 'Update', Entity: 'Product — USB-C Hub' },
      { Time: '24 Nov 2026, 11:40', Actor: 'Cara Manager', Action: 'Create', Entity: 'Product — Wireless Mouse' },
    ]
  }
  if (source === 'Broadcast') {
    return [
      { Title: 'November release notes', Audience: 'All customers', Channels: 'Email', Status: 'SENT', Sent: '24 Nov 2026' },
      { Title: 'Maintenance window', Audience: 'Admins', Channels: 'Email, In-app', Status: 'SENT', Sent: '21 Nov 2026' },
      { Title: 'New pricing plans', Audience: 'Trial users', Channels: 'Email', Status: 'FAILED', Sent: '20 Nov 2026' },
    ]
  }
  return [
    { Name: 'Ava Admin', Email: 'ava@example.com', Role: 'Admin', Status: 'Active' },
    { Name: 'Cara Manager', Email: 'cara@example.com', Role: 'Manager', Status: 'Active' },
    { Name: 'Ben Viewer', Email: 'ben@example.com', Role: 'Viewer', Status: 'Invited' },
  ]
}

/** A few realistic past exports so the centre is not empty on first visit.
    Dates are relative to `now` so the seeds always read as recent history. */
export function seedExportRecords(now = Date.now()): ExportRecord[] {
  const hour = 60 * 60 * 1000
  const day = 24 * hour
  const seeds: { filename: string; source: string; format: ExportFormat; age: number; status: ExportStatus; error?: string }[] = [
    { filename: 'users', source: 'Users', format: 'csv', age: 2 * hour, status: 'READY' },
    { filename: 'products', source: 'Products', format: 'xlsx', age: 1 * day + 3 * hour, status: 'READY' },
    { filename: 'revenue-report-november', source: 'Reports', format: 'pdf', age: 2 * day, status: 'READY' },
    { filename: 'audit-log', source: 'Audit Log', format: 'csv', age: 3 * day, status: 'READY' },
    { filename: 'broadcast-history', source: 'Broadcast', format: 'csv', age: 1 * day, status: 'FAILED', error: 'The broadcast service timed out while preparing the file.' },
    { filename: 'users-selected', source: 'Users', format: 'xlsx', age: 5 * day, status: 'READY' },
  ]
  return seeds.map((seed, index) => {
    const file = buildFileData(seed.format, seedRows(seed.source), seed.filename)
    return {
      id: `exp_seed_${index + 1}`,
      filename: file.filename,
      source: seed.source,
      format: seed.format,
      status: seed.status,
      createdAt: now - seed.age,
      size: file.size,
      payload: file.base64 ? { mime: file.mime, data: file.base64 } : null,
      ...(seed.error ? { error: seed.error } : {}),
    }
  })
}

export function readExportRecords(): ExportRecord[] {
  try {
    const raw = localStorage.getItem(EXPORTS_STORAGE_KEY)
    if (raw === null) {
      const seeds = seedExportRecords()
      saveExportRecords(seeds)
      return seeds
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ExportRecord[]) : seedExportRecords()
  } catch {
    return seedExportRecords()
  }
}

export function registerExport(input: {
  id?: string
  filename: string
  source?: string
  format: ExportFormat
  size?: number
  payload?: ExportPayload | null
  status?: ExportStatus
  createdAt?: number
  error?: string
}): ExportRecord {
  const record: ExportRecord = {
    id: input.id ?? `exp_${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`,
    filename: input.filename,
    source: input.source ?? 'Other',
    format: input.format,
    status: input.status ?? 'QUEUED',
    createdAt: input.createdAt ?? Date.now(),
    size: input.size ?? 0,
    payload: input.payload ?? null,
    ...(input.error ? { error: input.error } : {}),
  }
  saveExportRecords([record, ...readExportRecords()].slice(0, EXPORTS_MAX_STORED))
  return record
}

/** A failed export starts over: back to QUEUED, and the mock generation
    clock carries it to READY. Returns the updated record, or null. */
export function retryExport(id: string): ExportRecord | null {
  const records = readExportRecords()
  const target = records.find((record) => record.id === id)
  if (!target || target.status !== 'FAILED') return null
  const updated: ExportRecord = { ...target, status: 'QUEUED', createdAt: Date.now(), error: undefined }
  saveExportRecords(records.map((record) => (record.id === id ? updated : record)))
  return updated
}

/** Drop every finished export (READY or FAILED); in-progress exports are
    kept. Returns the records that remain. */
export function clearFinishedExports(now = Date.now()): ExportRecord[] {
  const remaining = readExportRecords().filter((record) => {
    const status = deriveExportStatus(record, now)
    return status === 'QUEUED' || status === 'PROCESSING'
  })
  saveExportRecords(remaining)
  return remaining
}

/** Re-download a READY export from its stored file. Returns false when
    there is no file to download (print exports, API-mode exports, or a
    payload too large to persist). */
export function downloadExportRecord(record: ExportRecord): boolean {
  if (record.format === 'print') return false
  const cached = exportBlobs.get(record.id)
  if (cached) {
    downloadBlob(cached.blob, cached.filename)
    return true
  }
  if (!record.payload) return false
  try {
    const binary = atob(record.payload.data)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    downloadBlob(new Blob([bytes], { type: record.payload.mime }), record.filename)
    return true
  } catch {
    return false
  }
}
