import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { webcrypto } from 'node:crypto'
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { FileUploader } from '@/components/ui/FileUploader'

function textFile(name: string, size = 12): File {
  return new File([new Uint8Array(size).fill(97)], name, {
    type: 'text/plain',
  })
}

/** jsdom has no object URLs; the uploader only needs stable strings. */
function mockObjectUrls() {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake-url')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
}

function fileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) throw new Error('file input not found')
  return input
}

function addFiles(container: HTMLElement, files: File[]) {
  const input = fileInput(container)
  Object.defineProperty(input, 'files', { value: files, configurable: true })
  fireEvent.change(input)
}

describe('FileUploader', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', webcrypto)
    mockObjectUrls()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('lists multiple selected files and reports them via onFiles', async () => {
    const onFiles = vi.fn()
    const { container } = render(
      <FileUploader accept="*/*" onFiles={onFiles} autoUpload={false} />,
    )
    addFiles(container, [textFile('a.txt'), textFile('b.txt')])
    expect(screen.getByText('a.txt')).toBeInTheDocument()
    expect(screen.getByText('b.txt')).toBeInTheDocument()
    expect(screen.getAllByText('Queued')).toHaveLength(2)
    expect(onFiles).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ file: expect.objectContaining({ name: 'a.txt' }) }),
        expect.objectContaining({ file: expect.objectContaining({ name: 'b.txt' }) }),
      ]),
    )
  })

  it('moves a file Queued → Uploading → Done with a resolving uploader', async () => {
    const { container } = render(
      <FileUploader
        accept="*/*"
        onFiles={() => {}}
        uploader={async () => {}}
      />,
    )
    addFiles(container, [textFile('a.txt')])
    expect(await screen.findByText('Done', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByLabelText('Upload complete')).toBeInTheDocument()
    expect(screen.queryByText('Queued')).not.toBeInTheDocument()
  })

  it('marks a file Failed with the error and recovers through Retry', async () => {
    let fail = true
    const { container } = render(
      <FileUploader
        accept="*/*"
        onFiles={() => {}}
        uploader={async () => {
          if (fail) throw new Error('Network down')
        }}
      />,
    )
    addFiles(container, [textFile('a.txt')])
    expect(await screen.findByText('Failed', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByText('Network down')).toBeInTheDocument()
    fail = false
    fireEvent.click(screen.getByRole('button', { name: 'Retry a.txt' }))
    expect(await screen.findByText('Done', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.queryByText('Network down')).not.toBeInTheDocument()
  })

  it('removes one file after confirming', async () => {
    const { container } = render(
      <FileUploader accept="*/*" onFiles={() => {}} autoUpload={false} />,
    )
    addFiles(container, [textFile('a.txt'), textFile('b.txt')])
    fireEvent.click(screen.getByRole('button', { name: 'Remove a.txt' }))
    expect(screen.getByText('Remove file?')).toBeInTheDocument()
    expect(
      screen.getByText('Remove “a.txt” from the upload queue? This cannot be undone.'),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() =>
      expect(screen.queryByText('a.txt')).not.toBeInTheDocument(),
    )
    expect(screen.getByText('b.txt')).toBeInTheDocument()
  })

  it('removes all selected files after confirming', async () => {
    const { container } = render(
      <FileUploader accept="*/*" onFiles={() => {}} autoUpload={false} />,
    )
    addFiles(container, [textFile('a.txt'), textFile('b.txt')])
    fireEvent.click(screen.getByLabelText('Select all files'))
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove selected (2)' }),
    )
    expect(screen.getByText('Remove selected files?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() =>
      expect(screen.queryByText('a.txt')).not.toBeInTheDocument(),
    )
    expect(screen.queryByText('b.txt')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Select all files' }),
    ).not.toBeInTheDocument()
  })

  it('clears finished files and leaves in-progress ones alone', async () => {
    const { container } = render(
      <FileUploader
        accept="*/*"
        onFiles={() => {}}
        uploader={async () => {}}
      />,
    )
    addFiles(container, [textFile('a.txt')])
    expect(await screen.findByText('Done', {}, { timeout: 5000 })).toBeInTheDocument()
    addFiles(container, [textFile('b.txt')])
    // b.txt is still uploading when the button is clicked; only the
    // finished file should be cleared.
    fireEvent.click(screen.getByRole('button', { name: /Clear finished/ }))
    expect(screen.queryByText('a.txt')).not.toBeInTheDocument()
    expect(screen.getByText('b.txt')).toBeInTheDocument()
  })

  it('rejects oversized files and wrong types with an error', () => {
    const { container } = render(
      <FileUploader accept="image/*" maxSizeMb={1} onFiles={() => {}} autoUpload={false} />,
    )
    const big = new File([new Uint8Array(2 * 1024 * 1024)], 'big.png', {
      type: 'image/png',
    })
    addFiles(container, [big])
    expect(screen.getByText('big.png is over 1 MB.')).toBeInTheDocument()
    expect(screen.queryByText('big.png', { selector: 'button' })).not.toBeInTheDocument()

    addFiles(container, [textFile('notes.txt')])
    expect(
      screen.getByText('notes.txt is not an accepted file type (image/*).'),
    ).toBeInTheDocument()
  })

  it('shows a SHA-256 prefix once the file has uploaded', async () => {
    const { container } = render(
      <FileUploader
        accept="*/*"
        onFiles={() => {}}
        uploader={async () => {}}
      />,
    )
    addFiles(container, [textFile('a.txt')])
    expect(await screen.findByText('Done', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(container.textContent).toMatch(/SHA-256 [0-9a-f]{12}…/)
  })
})
