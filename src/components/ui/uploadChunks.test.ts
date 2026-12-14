import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { webcrypto } from 'node:crypto'
import {
  CHUNK_SIZE_BYTES,
  chunkCountFor,
  chunkFor,
  mockChunkUploader,
  sha256Hex,
} from '@/components/ui/uploadChunks'

function fileOf(bytes: number, name = 'test.bin'): File {
  return new File([new Uint8Array(bytes)], name, { type: 'application/octet-stream' })
}

describe('chunkCountFor', () => {
  it('is 1 for an empty file', () => {
    expect(chunkCountFor(fileOf(0))).toBe(1)
  })

  it('is 1 for a file of exactly one chunk', () => {
    expect(chunkCountFor(fileOf(CHUNK_SIZE_BYTES))).toBe(1)
  })

  it('is 2 for a file one byte over one chunk', () => {
    expect(chunkCountFor(fileOf(CHUNK_SIZE_BYTES + 1))).toBe(2)
  })

  it('rounds up for a partial final chunk', () => {
    expect(chunkCountFor(fileOf(CHUNK_SIZE_BYTES * 2 + 123))).toBe(3)
  })
})

describe('chunkFor', () => {
  it('slices full chunks and a smaller final chunk', () => {
    const file = fileOf(CHUNK_SIZE_BYTES * 2 + 100)
    expect(chunkFor(file, 0).size).toBe(CHUNK_SIZE_BYTES)
    expect(chunkFor(file, 1).size).toBe(CHUNK_SIZE_BYTES)
    expect(chunkFor(file, 2).size).toBe(100)
  })

  it('covers the whole file without gaps or overlap', async () => {
    const bytes = new Uint8Array(CHUNK_SIZE_BYTES + 7)
    bytes[0] = 1
    bytes[CHUNK_SIZE_BYTES] = 2
    bytes[CHUNK_SIZE_BYTES + 6] = 3
    const file = new File([bytes], 'x.bin')
    const first = new Uint8Array(await chunkFor(file, 0).arrayBuffer())
    const second = new Uint8Array(await chunkFor(file, 1).arrayBuffer())
    expect(first[0]).toBe(1)
    expect(second[0]).toBe(2)
    expect(second[6]).toBe(3)
    expect(first.length + second.length).toBe(bytes.length)
  })
})

describe('sha256Hex', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', webcrypto)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('matches the known SHA-256 vector for "abc"', async () => {
    const hash = await sha256Hex(new Blob(['abc']))
    expect(hash).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('is deterministic and differs for different input', async () => {
    const a = await sha256Hex(new Blob(['hello']))
    const b = await sha256Hex(new Blob(['hello']))
    const c = await sha256Hex(new Blob(['world']))
    expect(a).toBe(b)
    expect(a).not.toBe(c)
    expect(a).toMatch(/^[0-9a-f]{64}$/)
  })

  it('falls back to a deterministic FNV-1a hash when WebCrypto is unavailable', async () => {
    vi.stubGlobal('crypto', undefined)
    const a = await sha256Hex(new Blob(['hello']))
    const b = await sha256Hex(new Blob(['hello']))
    const c = await sha256Hex(new Blob(['world']))
    expect(a).toMatch(/^fnv1a-[0-9a-f]+$/)
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })
})

describe('mockChunkUploader', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', webcrypto)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('resolves when the chunk hash matches', async () => {
    const file = fileOf(10)
    const chunk = chunkFor(file, 0)
    await expect(
      mockChunkUploader({
        file,
        chunkIndex: 0,
        totalChunks: 1,
        chunk,
        hash: await sha256Hex(chunk),
        fileHash: await sha256Hex(file),
      }),
    ).resolves.toBeUndefined()
  })

  it('rejects with the chunk number when the hash does not match', async () => {
    const file = fileOf(10)
    await expect(
      mockChunkUploader({
        file,
        chunkIndex: 1,
        totalChunks: 3,
        chunk: chunkFor(file, 0),
        hash: 'deadbeef',
        fileHash: 'deadbeef',
      }),
    ).rejects.toThrow('Chunk 2 of 3 failed its hash check.')
  })
})
