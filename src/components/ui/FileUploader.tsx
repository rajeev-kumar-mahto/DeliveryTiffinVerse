import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  CheckCircle2,
  Clock,
  Download,
  FileUp,
  FolderOpen,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { ConfirmModal, Modal } from '@/components/ui/Modal'
import { FileIcon } from '@/components/ui/FileIcon'
import { kindFromName, type FileKind } from '@/mocks/filesApi'
import {
  chunkCountFor,
  chunkFor,
  mockChunkUploader,
  sha256Hex,
  type ChunkUploader,
} from '@/components/ui/uploadChunks'

export type UploadStatus =
  | 'queued'
  | 'uploading'
  | 'paused'
  | 'done'
  | 'failed'
  | 'cancelled'

export interface UploadedFile {
  id: string
  file: File
  previewUrl: string | null
  objectUrl: string
  status: UploadStatus
  progress: number
  hash?: string
  error?: string
}

const STATUS_META: Record<
  UploadStatus,
  { label: string; badge: string; Icon: typeof Clock }
> = {
  queued: { label: 'Queued', badge: 'text-bg-secondary', Icon: Clock },
  uploading: { label: 'Uploading', badge: 'text-bg-primary', Icon: Upload },
  paused: { label: 'Paused', badge: 'text-bg-warning', Icon: Pause },
  done: { label: 'Done', badge: 'text-bg-success', Icon: CheckCircle2 },
  failed: { label: 'Failed', badge: 'text-bg-danger', Icon: XCircle },
  cancelled: { label: 'Cancelled', badge: 'text-bg-secondary', Icon: X },
}

interface UploadControl {
  paused: boolean
  cancelled: boolean
  waiters: Array<() => void>
}

function acceptsFile(file: File, accept: string): boolean {
  const patterns = accept
    .split(',')
    .map((pattern) => pattern.trim().toLowerCase())
    .filter(Boolean)
  if (patterns.length === 0) return true
  return patterns.some((pattern) => {
    if (pattern === '*' || pattern === '*/*') return true
    if (pattern.endsWith('/*'))
      return file.type.toLowerCase().startsWith(pattern.slice(0, -1))
    if (pattern.startsWith('.'))
      return file.name.toLowerCase().endsWith(pattern)
    return file.type.toLowerCase() === pattern
  })
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / 1024).toFixed(1)} KB`
}

/** Preview + details for one file: image full view, PDF embed, native
    audio/video players, and a "preview isn't available" note for the rest.
    Click-to-open only — nothing previews until the user asks for it. */
export function FilePreviewContent({
  name,
  url,
  mimeType,
  kind,
  sizeText,
  dateText,
}: {
  name: string
  url?: string | null
  mimeType?: string
  kind?: FileKind
  sizeText?: string
  dateText?: string
}) {
  const resolvedKind = kind ?? kindFromName(name)
  const isImage = mimeType?.startsWith('image/') || resolvedKind === 'image'
  const isVideo = mimeType?.startsWith('video/') || resolvedKind === 'video'
  const isAudio = mimeType?.startsWith('audio/') || resolvedKind === 'audio'
  const isPdf =
    mimeType === 'application/pdf' || resolvedKind === 'pdf'
  return (
    <div>
      {isImage && url ? (
        <img src={url} alt={name} className="img-fluid rounded w-100" />
      ) : isVideo && url ? (
        <video src={url} controls className="w-100 rounded" />
      ) : isAudio && url ? (
        <audio src={url} controls className="w-100" />
      ) : isPdf && url ? (
        <iframe
          src={url}
          title={name}
          className="w-100 rounded border"
          style={{ height: 420 }}
        />
      ) : (
        <div className="text-center py-4">
          <FileIcon kind={resolvedKind} size={48} />
          <p className="text-muted small mb-0 mt-2">
            Preview isn&apos;t available for this file — download it to open
            it.
          </p>
        </div>
      )}
      <dl className="row mb-0 mt-3 small">
        <dt className="col-sm-3">Name</dt>
        <dd className="col-sm-9 text-break">{name}</dd>
        {sizeText && (
          <>
            <dt className="col-sm-3">Size</dt>
            <dd className="col-sm-9">{sizeText}</dd>
          </>
        )}
        <dt className="col-sm-3">Type</dt>
        <dd className="col-sm-9">
          {mimeType ?? resolvedKind.toUpperCase()}
        </dd>
        {dateText && (
          <>
            <dt className="col-sm-3">Uploaded</dt>
            <dd className="col-sm-9">{dateText}</dd>
          </>
        )}
      </dl>
    </div>
  )
}

export function FileUploader({
  accept = 'image/*',
  multiple = true,
  maxSizeMb = 5,
  onFiles,
  uploader = mockChunkUploader,
  autoUpload = true,
}: {
  accept?: string
  multiple?: boolean
  maxSizeMb?: number
  onFiles: (files: UploadedFile[]) => void
  uploader?: ChunkUploader
  autoUpload?: boolean
}) {
  const [files, setFilesState] = useState<UploadedFile[]>([])
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [preview, setPreview] = useState<UploadedFile | null>(null)
  const [confirming, setConfirming] = useState<
    | { kind: 'single'; id: string; name: string }
    | { kind: 'selected'; count: number }
    | null
  >(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const filesRef = useRef<UploadedFile[]>([])
  const onFilesRef = useRef(onFiles)
  onFilesRef.current = onFiles
  const controlsRef = useRef(new Map<string, UploadControl>())
  const uploadedChunksRef = useRef(new Map<string, number>())

  const commit = (next: UploadedFile[], emit: boolean) => {
    filesRef.current = next
    setFilesState(next)
    if (emit) onFilesRef.current(next)
  }

  const patch = (
    id: string,
    update: Partial<UploadedFile>,
    emit = false,
  ) => {
    commit(
      filesRef.current.map((item) =>
        item.id === id ? { ...item, ...update } : item,
      ),
      emit,
    )
  }

  const controlFor = (id: string): UploadControl => {
    let control = controlsRef.current.get(id)
    if (!control) {
      control = { paused: false, cancelled: false, waiters: [] }
      controlsRef.current.set(id, control)
    }
    return control
  }

  const wake = (id: string) => {
    const control = controlFor(id)
    const waiters = control.waiters.splice(0)
    waiters.forEach((resolve) => resolve())
  }

  const waitIfPaused = (id: string): Promise<void> => {
    const control = controlFor(id)
    if (!control.paused) return Promise.resolve()
    return new Promise((resolve) => {
      control.waiters.push(resolve)
    })
  }

  const revoke = (item: UploadedFile) => {
    URL.revokeObjectURL(item.objectUrl)
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
  }

  const runUpload = async (id: string, resumeFrom = 0) => {
    const snapshot = filesRef.current.find((item) => item.id === id)
    if (!snapshot) return
    const control = controlFor(id)
    control.cancelled = false
    control.paused = false
    let fileHash = snapshot.hash
    if (!fileHash) {
      fileHash = await sha256Hex(snapshot.file)
      if (control.cancelled) {
        patch(id, { status: 'cancelled', hash: fileHash }, true)
        return
      }
      patch(id, { hash: fileHash })
    }
    const total = chunkCountFor(snapshot.file)
    patch(id, { status: 'uploading', error: undefined })
    for (let index = resumeFrom; index < total; index++) {
      if (control.cancelled) {
        patch(id, { status: 'cancelled' }, true)
        return
      }
      await waitIfPaused(id)
      if (control.cancelled) {
        patch(id, { status: 'cancelled' }, true)
        return
      }
      const chunk = chunkFor(snapshot.file, index)
      const hash = await sha256Hex(chunk)
      try {
        await uploader({
          file: snapshot.file,
          chunkIndex: index,
          totalChunks: total,
          chunk,
          hash,
          fileHash,
        })
      } catch (caught) {
        uploadedChunksRef.current.set(id, index)
        patch(
          id,
          {
            status: 'failed',
            error:
              caught instanceof Error ? caught.message : 'Upload failed.',
          },
          true,
        )
        return
      }
      uploadedChunksRef.current.set(id, index + 1)
      patch(id, { progress: Math.round(((index + 1) / total) * 100) })
    }
    patch(id, { status: 'done', progress: 100 }, true)
  }

  const addFiles = (list: FileList | File[]) => {
    const incoming = Array.from(list)
    const next: UploadedFile[] = []
    const problems: string[] = []
    for (const file of incoming) {
      if (file.size > maxSizeMb * 1024 * 1024) {
        problems.push(`${file.name} is over ${maxSizeMb} MB.`)
        continue
      }
      if (!acceptsFile(file, accept)) {
        problems.push(`${file.name} is not an accepted file type (${accept}).`)
        continue
      }
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${file.name}`
      next.push({
        id,
        file,
        previewUrl: file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : null,
        objectUrl: URL.createObjectURL(file),
        status: 'queued',
        progress: 0,
      })
    }
    setError(problems.length > 0 ? problems.join(' ') : null)
    if (next.length === 0) return
    const previous = filesRef.current
    if (!multiple)
      previous.forEach((item) => {
        const control = controlFor(item.id)
        control.cancelled = true
        wake(item.id)
        revoke(item)
      })
    const merged = multiple ? [...filesRef.current, ...next] : next
    commit(merged, true)
    if (autoUpload)
      for (const item of next) void runUpload(item.id)
  }

  const removeItem = (id: string) => {
    const item = filesRef.current.find((entry) => entry.id === id)
    if (item) {
      const control = controlFor(id)
      control.cancelled = true
      wake(id)
      revoke(item)
    }
    controlsRef.current.delete(id)
    uploadedChunksRef.current.delete(id)
    setSelected((current) => {
      const next = new Set(current)
      next.delete(id)
      return next
    })
    if (preview?.id === id) setPreview(null)
    commit(
      filesRef.current.filter((entry) => entry.id !== id),
      true,
    )
  }

  const removeWithFade = (id: string) => {
    setRemoving(id)
    window.setTimeout(() => {
      removeItem(id)
      setRemoving(null)
    }, 200)
  }

  const clearFinished = () => {
    const finished = filesRef.current.filter((item) =>
      ['done', 'failed', 'cancelled'].includes(item.status),
    )
    finished.forEach((item) => {
      revoke(item)
      controlsRef.current.delete(item.id)
      uploadedChunksRef.current.delete(item.id)
    })
    const finishedIds = new Set(finished.map((item) => item.id))
    setSelected((current) => {
      const next = new Set(current)
      finishedIds.forEach((id) => next.delete(id))
      return next
    })
    commit(
      filesRef.current.filter((item) => !finishedIds.has(item.id)),
      true,
    )
  }

  const pauseItem = (id: string) => {
    controlFor(id).paused = true
    patch(id, { status: 'paused' })
  }

  const resumeItem = (id: string) => {
    const control = controlFor(id)
    control.paused = false
    patch(id, { status: 'uploading' })
    wake(id)
  }

  const cancelItem = (id: string) => {
    const control = controlFor(id)
    control.cancelled = true
    wake(id)
    patch(id, { status: 'cancelled' }, true)
  }

  const retryItem = (id: string) => {
    const control = controlFor(id)
    control.cancelled = false
    control.paused = false
    patch(id, { status: 'uploading', error: undefined })
    void runUpload(id, uploadedChunksRef.current.get(id) ?? 0)
  }

  useEffect(
    () => () => {
      for (const control of controlsRef.current.values()) {
        control.cancelled = true
        control.waiters.splice(0).forEach((resolve) => resolve())
      }
      filesRef.current.forEach((item) => revoke(item))
    },
    [],
  )

  const summary = (() => {
    const counts = new Map<UploadStatus, number>()
    for (const item of files)
      counts.set(item.status, (counts.get(item.status) ?? 0) + 1)
    return (Object.keys(STATUS_META) as UploadStatus[])
      .filter((status) => (counts.get(status) ?? 0) > 0)
      .map(
        (status) =>
          `${counts.get(status)} ${STATUS_META[status].label.toLowerCase()}`,
      )
      .join(' · ')
  })()
  const finishedCount = files.filter((item) =>
    ['done', 'failed', 'cancelled'].includes(item.status),
  ).length
  const allSelected = files.length > 0 && selected.size === files.length

  const confirmRemove = () => {
    if (!confirming) return
    if (confirming.kind === 'single') removeWithFade(confirming.id)
    else {
      const ids = [...selected]
      ids.forEach((id) => removeItem(id))
      setSelected(new Set())
    }
    setConfirming(null)
  }

  return (
    <div>
      <div
        className={`border rounded p-4 text-center ${dragging ? 'border-primary bg-primary-subtle asb-dropzone-dragging' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Upload files"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') inputRef.current?.click()
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          addFiles(event.dataTransfer.files)
        }}
      >
        <FileUp size={28} className="text-muted mb-2" />
        <p className="mb-1">Drop files here or click to browse</p>
        <p className="text-muted small mb-0">
          {accept} · up to {maxSizeMb} MB each
        </p>
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="d-none" onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.target.value = '' }} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="d-none" onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.target.value = '' }} />
      </div>
      <div className="d-flex flex-wrap gap-2 mt-2">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => cameraRef.current?.click()}
        >
          <Camera size={18} className="me-1" /> Take photo
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => inputRef.current?.click()}
        >
          <FolderOpen size={18} className="me-1" /> Select from files
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mt-2 py-2 small asb-upload-error" key={error}>
          {error}
        </div>
      )}
      {files.length > 0 && (
        <>
          <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
            <input
              type="checkbox"
              className="form-check-input"
              checked={allSelected}
              ref={(el) => {
                if (el)
                  el.indeterminate =
                    selected.size > 0 && !allSelected
              }}
              onChange={(event) =>
                setSelected(
                  event.target.checked
                    ? new Set(files.map((item) => item.id))
                    : new Set(),
                )
              }
              aria-label="Select all files"
            />
            <span className="small text-muted">{summary}</span>
            <span className="ms-auto d-flex gap-2">
              {selected.size > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() =>
                    setConfirming({
                      kind: 'selected',
                      count: selected.size,
                    })
                  }
                >
                  <Trash2 size={16} className="me-1" />
                  Remove selected ({selected.size})
                </button>
              )}
              {finishedCount > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={clearFinished}
                >
                  Clear finished ({finishedCount})
                </button>
              )}
            </span>
          </div>
          <ul className="list-group mt-2">
            {files.map((item) => {
              const meta = STATUS_META[item.status]
              const done = item.status === 'done'
              return (
                <li
                  key={item.id}
                  className="list-group-item asb-upload-preview"
                  style={{ opacity: removing === item.id ? 0 : 1, transform: removing === item.id ? 'scale(0.97)' : 'scale(1)', transition: 'opacity 0.2s ease-out, transform 0.2s ease-out' }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <input
                      type="checkbox"
                      className="form-check-input flex-shrink-0"
                      checked={selected.has(item.id)}
                      onChange={() =>
                        setSelected((current) => {
                          const next = new Set(current)
                          if (next.has(item.id)) next.delete(item.id)
                          else next.add(item.id)
                          return next
                        })
                      }
                      aria-label={`Select ${item.file.name}`}
                    />
                    <button
                      type="button"
                      className="btn p-0 border-0 bg-transparent flex-shrink-0"
                      onClick={() => setPreview(item)}
                      aria-label={`Preview ${item.file.name}`}
                      title="Preview"
                    >
                      {item.previewUrl ? (
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className={`rounded object-fit-cover ${item.status === 'uploading' ? 'asb-skeleton' : ''}`}
                          width={48}
                          height={48}
                        />
                      ) : (
                        <FileIcon
                          kind={kindFromName(item.file.name)}
                          size={24}
                        />
                      )}
                    </button>
                    <span className="flex-grow-1 min-w-0">
                      <button
                        type="button"
                        className="btn btn-link p-0 text-start text-truncate d-block w-100 text-body text-decoration-none"
                        onClick={() => setPreview(item)}
                        title={item.file.name}
                      >
                        {item.file.name}
                      </button>
                      <span className="text-muted small d-block">
                        {formatSize(item.file.size)}
                        {item.hash
                          ? ` · SHA-256 ${item.hash.slice(0, 12)}…`
                          : ''}
                      </span>
                      {item.error && (
                        <span className="text-danger small d-block">
                          {item.error}
                        </span>
                      )}
                    </span>
                    <span
                      className={`badge ${meta.badge} flex-shrink-0 d-inline-flex align-items-center gap-1`}
                    >
                      <meta.Icon size={12} />
                      {meta.label}
                      {item.status === 'uploading' ? ` ${item.progress}%` : ''}
                    </span>
                    {done && (
                      <span
                        className="text-success flex-shrink-0 asb-upload-preview"
                        aria-label="Upload complete"
                      >
                        <CheckCircle2 size={18} />
                      </span>
                    )}
                    <span className="d-flex gap-1 flex-shrink-0">
                      {item.status === 'uploading' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          aria-label={`Pause ${item.file.name}`}
                          title="Pause"
                          onClick={() => pauseItem(item.id)}
                        >
                          <Pause size={16} />
                        </button>
                      )}
                      {item.status === 'paused' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          aria-label={`Resume ${item.file.name}`}
                          title="Resume"
                          onClick={() => resumeItem(item.id)}
                        >
                          <Play size={16} />
                        </button>
                      )}
                      {['queued', 'uploading', 'paused'].includes(
                        item.status,
                      ) && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          aria-label={`Cancel ${item.file.name}`}
                          title="Cancel"
                          onClick={() => cancelItem(item.id)}
                        >
                          <X size={16} />
                        </button>
                      )}
                      {item.status === 'failed' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          aria-label={`Retry ${item.file.name}`}
                          title="Retry"
                          onClick={() => retryItem(item.id)}
                        >
                          <RotateCcw size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        aria-label={`Remove ${item.file.name}`}
                        title="Remove"
                        onClick={() =>
                          setConfirming({
                            kind: 'single',
                            id: item.id,
                            name: item.file.name,
                          })
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </span>
                  </div>
                  {(item.status === 'uploading' ||
                    item.status === 'paused') && (
                    <ProgressBar
                      value={item.progress}
                      size="sm"
                      label={`Uploading ${item.file.name} — ${item.progress}%`}
                      className="mt-2"
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
      <Modal
        open={preview !== null}
        title={preview?.file.name ?? 'Preview'}
        onClose={() => setPreview(null)}
        size="lg"
        footer={
          preview ? (
            <>
              <a
                className="btn btn-primary"
                href={preview.objectUrl}
                download={preview.file.name}
              >
                <Download size={18} className="me-1" /> Download
              </a>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setPreview(null)
                  setConfirming({
                    kind: 'single',
                    id: preview.id,
                    name: preview.file.name,
                  })
                }}
              >
                <Trash2 size={18} className="me-1" /> Delete
              </button>
            </>
          ) : undefined
        }
      >
        {preview && (
          <FilePreviewContent
            name={preview.file.name}
            url={preview.objectUrl}
            mimeType={preview.file.type}
            sizeText={formatSize(preview.file.size)}
            dateText={new Date(preview.file.lastModified).toLocaleString()}
          />
        )}
      </Modal>
      <ConfirmModal
        open={confirming !== null}
        title={
          confirming?.kind === 'selected'
            ? 'Remove selected files?'
            : 'Remove file?'
        }
        message={
          confirming?.kind === 'single'
            ? `Remove “${confirming.name}” from the upload queue? This cannot be undone.`
            : confirming
              ? `Remove ${confirming.count} selected files from the upload queue? This cannot be undone.`
              : ''
        }
        confirmLabel="Remove"
        onClose={() => setConfirming(null)}
        onConfirm={confirmRemove}
      />
    </div>
  )
}

export function ImageCropper({ src, onCrop }: { src: string; onCrop: (dataUrl: string) => void }) {
  const [zoom, setZoom] = useState(1)
  const [offsetX, setOffsetX] = useState(50)
  const [offsetY, setOffsetY] = useState(50)
  const [result, setResult] = useState<string | null>(null)

  const crop = () => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const size = 256
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const scale = Math.max(size / img.width, size / img.height) * zoom
      const drawW = img.width * scale
      const drawH = img.height * scale
      const dx = (size - drawW) * (offsetX / 100)
      const dy = (size - drawH) * (offsetY / 100)
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, size, size)
      ctx.drawImage(img, dx, dy, drawW, drawH)
      const dataUrl = canvas.toDataURL('image/png')
      setResult(dataUrl)
      onCrop(dataUrl)
    }
    img.src = src
  }

  return (
    <div>
      <div className="d-flex gap-3 align-items-start flex-wrap">
        <img src={src} alt="Crop source" className="rounded border object-fit-cover" style={{ width: 200, height: 200 }} />
        {result && <img src={result} alt="Cropped preview" className="rounded border" width={120} height={120} />}
      </div>
      <div className="mt-3">
        <label className="form-label" htmlFor="crop-zoom">
          Zoom: {zoom.toFixed(1)}x
        </label>
        <input id="crop-zoom" type="range" className="form-range" min={1} max={3} step={0.1} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
        <div className="row">
          <div className="col-6">
            <label className="form-label" htmlFor="crop-x">
              Horizontal: {offsetX}%
            </label>
            <input id="crop-x" type="range" className="form-range" min={0} max={100} value={offsetX} onChange={(event) => setOffsetX(Number(event.target.value))} />
          </div>
          <div className="col-6">
            <label className="form-label" htmlFor="crop-y">
              Vertical: {offsetY}%
            </label>
            <input id="crop-y" type="range" className="form-range" min={0} max={100} value={offsetY} onChange={(event) => setOffsetY(Number(event.target.value))} />
          </div>
        </div>
        <button type="button" className="btn btn-primary mt-2" onClick={crop}>
          Crop to 256×256
        </button>
      </div>
    </div>
  )
}
