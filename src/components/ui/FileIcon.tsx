import { File, FileArchive, FileAudio, FileCode2, FileImage, FileSpreadsheet, FileText, FileVideo, Folder, type LucideIcon } from 'lucide-react'
import type { FileKind } from '@/mocks/filesApi'
import { FILE_KIND_COLORS } from '@/lib/theme'

const icons: Record<FileKind, LucideIcon> = {
  pdf: FileText,
  word: FileText,
  excel: FileSpreadsheet,
  powerpoint: FileText,
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  zip: FileArchive,
  code: FileCode2,
  text: FileText,
  folder: Folder,
  other: File,
}

export function FileIcon({ kind, size = 22 }: { kind: FileKind; size?: number }) {
  const entry = FILE_KIND_COLORS[kind] ?? FILE_KIND_COLORS.other!
  const Icon = icons[kind]
  return (
    <span className="d-inline-flex align-items-center justify-content-center rounded" style={{ backgroundColor: entry.bg, color: entry.color, width: size + 16, height: size + 16 }}>
      <Icon size={size} />
    </span>
  )
}
