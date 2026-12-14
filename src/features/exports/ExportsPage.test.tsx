import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { ExportsPage } from '@/features/exports/ExportsPage'
import {
  deriveExportStatus,
  formatExportSize,
  readExportRecords,
  registerExport,
  type ExportRecord,
} from '@/lib/api/exports'

function renderPage() {
  return render(<ExportsPage />)
}

describe('Export Centre', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders the seeded exports with file, source, format, status, date and size', () => {
    renderPage()
    expect(screen.getByText('users.csv')).toBeInTheDocument()
    expect(screen.getByText('products.xlsx')).toBeInTheDocument()
    expect(screen.getByText('revenue-report-november.pdf')).toBeInTheDocument()
    expect(screen.getByText('audit-log.csv')).toBeInTheDocument()
    expect(screen.getByText('broadcast-history.csv')).toBeInTheDocument()
    expect(screen.getByText('users-selected.xlsx')).toBeInTheDocument()
    expect(screen.getByText('6 of 6 exports')).toBeInTheDocument()
    // Seeded failure is visible with its reason and a retry action.
    expect(screen.getByText('The broadcast service timed out while preparing the file.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
    // Ready rows offer a re-download.
    expect(screen.getAllByRole('button', { name: /download/i })).toHaveLength(5)
  })

  it('registerExport adds a row that the centre lists', () => {
    registerExport({
      filename: 'roles.xlsx',
      source: 'Roles & Permissions',
      format: 'xlsx',
      size: 1234,
      status: 'READY',
      payload: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', data: 'aGVsbG8=' },
    })
    renderPage()
    expect(screen.getByText('roles.xlsx')).toBeInTheDocument()
    // Once in the table row, once as a source-filter option.
    expect(screen.getAllByText('Roles & Permissions')).toHaveLength(2)
    expect(screen.getByText('7 of 7 exports')).toBeInTheDocument()
    expect(readExportRecords()).toHaveLength(7)
  })

  it('status filter shows only matching exports', () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Filter by status'), { target: { value: 'FAILED' } })
    expect(screen.getByText('broadcast-history.csv')).toBeInTheDocument()
    expect(screen.queryByText('users.csv')).not.toBeInTheDocument()
    expect(screen.getByText('1 of 6 exports')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by status'), { target: { value: 'READY' } })
    expect(screen.getByText('users.csv')).toBeInTheDocument()
    expect(screen.queryByText('broadcast-history.csv')).not.toBeInTheDocument()
    expect(screen.getByText('5 of 6 exports')).toBeInTheDocument()
  })

  it('search and source filter narrow the list', () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'audit' } })
    expect(screen.getByText('audit-log.csv')).toBeInTheDocument()
    expect(screen.queryByText('users.csv')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Search'), { target: { value: '' } })
    fireEvent.change(screen.getByLabelText('Filter by source'), { target: { value: 'Users' } })
    expect(screen.getByText('users.csv')).toBeInTheDocument()
    expect(screen.getByText('users-selected.xlsx')).toBeInTheDocument()
    expect(screen.queryByText('products.xlsx')).not.toBeInTheDocument()
    expect(screen.getByText('2 of 6 exports')).toBeInTheDocument()
  })

  it('retry moves a failed export back to queued', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: /retry/i }))
    expect(screen.getByText('broadcast-history.csv')).toBeInTheDocument()
    expect(screen.getByText('QUEUED')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument()
  })

  it('clear finished asks for confirmation, then empties the centre', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: /clear finished/i }))
    const dialog = screen.getByRole('dialog', { name: 'Clear finished exports' })
    expect(within(dialog).getByText(/Remove all 6 finished/)).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Clear finished' }))
    expect(screen.getByText('No exports yet')).toBeInTheDocument()
    expect(readExportRecords()).toHaveLength(0)
  })
})

describe('export registry helpers', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('deriveExportStatus follows the mock generation clock', () => {
    const now = Date.now()
    const base: ExportRecord = {
      id: 'x',
      filename: 'users.csv',
      source: 'Users',
      format: 'csv',
      status: 'QUEUED',
      createdAt: now,
      size: 10,
    }
    expect(deriveExportStatus(base, now)).toBe('QUEUED')
    expect(deriveExportStatus(base, now + 601)).toBe('PROCESSING')
    expect(deriveExportStatus(base, now + 1401)).toBe('READY')
    expect(deriveExportStatus({ ...base, status: 'FAILED' }, now + 100_000)).toBe('FAILED')
  })

  it('formatExportSize renders bytes, kilobytes and megabytes', () => {
    expect(formatExportSize(0)).toBe('—')
    expect(formatExportSize(512)).toBe('512 B')
    expect(formatExportSize(2048)).toBe('2.0 KB')
    expect(formatExportSize(2 * 1024 * 1024)).toBe('2.0 MB')
  })
})
