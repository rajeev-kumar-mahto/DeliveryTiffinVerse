import { describe, expect, it } from 'vitest'
import { buildCsv, buildPdf, buildXlsx } from '@/lib/api/exports'

describe('buildCsv', () => {
  it('returns an empty string for no rows', () => {
    expect(buildCsv([])).toBe('')
  })

  it('writes headers and rows', () => {
    expect(
      buildCsv([
        { name: 'Ada', role: 'Admin' },
        { name: 'Bo', role: 'Viewer' },
      ]),
    ).toBe('name,role\nAda,Admin\nBo,Viewer')
  })

  it('quotes values containing commas, quotes or newlines', () => {
    expect(buildCsv([{ name: 'Doe, Jane', note: 'said "hi"\nbye' }])).toBe('name,note\n"Doe, Jane","said ""hi""\nbye"')
  })

  it('renders undefined as an empty cell', () => {
    expect(buildCsv([{ name: 'Ada', role: undefined }])).toBe('name,role\nAda,')
  })
})

describe('buildXlsx', () => {
  it('returns a non-empty spreadsheet blob', async () => {
    const blob = buildXlsx([{ name: 'Ada', role: 'Admin' }])
    expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    expect(blob.size).toBeGreaterThan(100)
  })
})

describe('buildPdf', () => {
  it('returns a non-empty PDF blob with and without rows', () => {
    const withRows = buildPdf([{ name: 'Ada' }], 'Users')
    expect(withRows.type).toBe('application/pdf')
    expect(withRows.size).toBeGreaterThan(100)
    const empty = buildPdf([], 'Users')
    expect(empty.type).toBe('application/pdf')
    expect(empty.size).toBeGreaterThan(100)
  })
})
