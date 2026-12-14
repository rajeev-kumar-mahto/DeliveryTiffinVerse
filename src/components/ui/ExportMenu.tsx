import { useEffect, useRef, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react'
import clsx from 'clsx'
import { useExportJob, type ExportFormat, type ExportRow } from '@/lib/api/exports'

export function ExportMenu({ rows, filename, disabled }: { rows: () => ExportRow[]; filename: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  const { job, start, download, reset } = useExportJob()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open ])

  useEffect(() => {
    if (job?.status === 'READY') download()
  }, [job?.status, download])

  const choose = (format: ExportFormat) => {
    setOpen(false)
    reset()
    start(format, rows(), filename)
  }

  return (
    <div className="dropdown" ref={ref}>
      <button type="button" className="btn btn-outline-secondary dropdown-toggle d-inline-flex align-items-center gap-1" disabled={disabled} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <Download size={16} /> Export
      </button>
      <ul className={clsx('dropdown-menu', open && 'show')}>
        <li>
          <button type="button" className="dropdown-item d-flex gap-2" onClick={() => choose('csv')}>
            <FileText size={15} /> CSV
          </button>
        </li>
        <li>
          <button type="button" className="dropdown-item d-flex gap-2" onClick={() => choose('xlsx')}>
            <FileSpreadsheet size={15} /> Excel (.xlsx)
          </button>
        </li>
        <li>
          <button type="button" className="dropdown-item d-flex gap-2" onClick={() => choose('pdf')}>
            <FileText size={15} /> PDF
          </button>
        </li>
        <li>
          <button type="button" className="dropdown-item d-flex gap-2" onClick={() => choose('print')}>
            <Printer size={15} /> Print
          </button>
        </li>
      </ul>
      {job && job.status !== 'READY' && (
        <span className="ms-2 small text-muted" role="status">
          Export {job.status.toLowerCase()}…
        </span>
      )}
      {job?.status === 'READY' && (
        <button type="button" className="btn btn-sm btn-success ms-2" onClick={download}>
          Download {job.format.toUpperCase()}
        </button>
      )}
    </div>
  )
}
