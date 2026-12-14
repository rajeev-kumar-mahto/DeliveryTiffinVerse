export type FileKind = 'pdf' | 'word' | 'excel' | 'powerpoint' | 'image' | 'video' | 'audio' | 'zip' | 'code' | 'text' | 'folder' | 'other'

export interface ManagedFile {
  id: string
  name: string
  kind: FileKind
  sizeKb: number
  folder: string
  modifiedAt: string
  thumbnailUrl?: string
  url?: string
}

const seed: ManagedFile[] = [
  { id: 'f-1', name: 'Q2 Report.pdf', kind: 'pdf', sizeKb: 1840, folder: 'Documents', modifiedAt: '2026-06-10T10:00:00.000Z' },
  { id: 'f-2', name: 'Budget 2026.xlsx', kind: 'excel', sizeKb: 420, folder: 'Documents', modifiedAt: '2026-06-09T09:00:00.000Z' },
  { id: 'f-3', name: 'Brand Guidelines.docx', kind: 'word', sizeKb: 960, folder: 'Documents', modifiedAt: '2026-06-08T14:00:00.000Z' },
  { id: 'f-4', name: 'Launch Deck.pptx', kind: 'powerpoint', sizeKb: 5120, folder: 'Marketing', modifiedAt: '2026-06-07T11:00:00.000Z' },
  { id: 'f-5', name: 'Hero photo.jpg', kind: 'image', sizeKb: 2300, folder: 'Marketing', modifiedAt: '2026-06-06T16:00:00.000Z', thumbnailUrl: '/seed/hero.svg' },
  { id: 'f-6', name: 'Product demo.mp4', kind: 'video', sizeKb: 48200, folder: 'Marketing', modifiedAt: '2026-06-05T13:00:00.000Z' },
  { id: 'f-7', name: 'Podcast ep 12.mp3', kind: 'audio', sizeKb: 12400, folder: 'Media', modifiedAt: '2026-06-04T10:00:00.000Z' },
  { id: 'f-8', name: 'Backup June.zip', kind: 'zip', sizeKb: 96400, folder: 'Documents', modifiedAt: '2026-06-03T08:00:00.000Z' },
  { id: 'f-9', name: 'App.tsx', kind: 'code', sizeKb: 18, folder: 'Code', modifiedAt: '2026-06-02T17:00:00.000Z' },
  { id: 'f-10', name: 'Notes.txt', kind: 'text', sizeKb: 4, folder: 'Documents', modifiedAt: '2026-06-01T09:00:00.000Z' },
  { id: 'f-11', name: 'Dashboard.png', kind: 'image', sizeKb: 890, folder: 'Marketing', modifiedAt: '2026-05-30T12:00:00.000Z', thumbnailUrl: '/seed/dashboard.svg' },
  { id: 'f-12', name: 'Contract.pdf', kind: 'pdf', sizeKb: 310, folder: 'Documents', modifiedAt: '2026-05-28T15:00:00.000Z' },
]

const KEY = 'asb_mock_files_v1'

function load(): ManagedFile[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as ManagedFile[]
  } catch {
    // fall through to seed
  }
  return seed
}

function save(files: ManagedFile[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(files))
  } catch {
    // storage unavailable; changes still apply in memory
  }
}

let files = load()

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export function kindFromName(name: string): FileKind {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (['pdf'].includes(ext)) return 'pdf'
  if (['doc', 'docx'].includes(ext)) return 'word'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'excel'
  if (['ppt', 'pptx'].includes(ext)) return 'powerpoint'
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'image'
  if (['mp4', 'mov', 'webm'].includes(ext)) return 'video'
  if (['mp3', 'wav', 'ogg'].includes(ext)) return 'audio'
  if (['zip', 'rar', 'tar', 'gz'].includes(ext)) return 'zip'
  if (['ts', 'tsx', 'js', 'jsx', 'py', 'json', 'html', 'css'].includes(ext)) return 'code'
  if (['txt', 'md'].includes(ext)) return 'text'
  return 'other'
}

export const filesMock = {
  async list(folder: string, search: string): Promise<ManagedFile[]> {
    await delay()
    const q = search.trim().toLowerCase()
    return files
      .filter((f) => folder === 'All' || f.folder === folder)
      .filter((f) => !q || f.name.toLowerCase().includes(q))
      .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
  },
  folders(): string[] {
    return Array.from(new Set(files.map((f) => f.folder)))
  },
  async add(input: { name: string; sizeKb: number; folder: string; url?: string }): Promise<ManagedFile> {
    await delay()
    const file: ManagedFile = { id: `f-${Date.now()}`, name: input.name, kind: kindFromName(input.name), sizeKb: input.sizeKb, folder: input.folder, modifiedAt: new Date().toISOString(), url: input.url }
    files = [file, ...files]
    save(files)
    return file
  },
  async rename(id: string, name: string): Promise<void> {
    await delay(120)
    files = files.map((f) => (f.id === id ? { ...f, name, kind: kindFromName(name) } : f))
    save(files)
  },
  async move(id: string, folder: string): Promise<void> {
    await delay(120)
    files = files.map((f) => (f.id === id ? { ...f, folder } : f))
    save(files)
  },
  async remove(id: string): Promise<void> {
    await delay(120)
    files = files.filter((f) => f.id !== id)
    save(files)
  },
  totalSizeKb(): number {
    return files.reduce((sum, f) => sum + f.sizeKb, 0)
  },
}
