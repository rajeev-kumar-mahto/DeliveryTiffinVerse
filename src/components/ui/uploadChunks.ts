export const CHUNK_SIZE_BYTES = 1024 * 1024;

export interface ChunkUploadRequest {
  file: File;
  chunkIndex: number;
  totalChunks: number;
  chunk: Blob;
  hash: string;
  fileHash: string;
}

export type ChunkUploader = (request: ChunkUploadRequest) => Promise<void>;

export function chunkCountFor(file: File): number {
  return Math.max(1, Math.ceil(file.size / CHUNK_SIZE_BYTES));
}

export function chunkFor(file: File, index: number): Blob {
  return file.slice(
    index * CHUNK_SIZE_BYTES,
    (index + 1) * CHUNK_SIZE_BYTES,
  );
}

export async function sha256Hex(data: Blob): Promise<string> {
  const buffer = await data.arrayBuffer();
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return [...new Uint8Array(digest)]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 0x811c9dc5;
  for (const byte of new Uint8Array(buffer)) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv1a-${(hash >>> 0).toString(16)}`;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export const mockChunkUploader: ChunkUploader = async (request) => {
  await delay(120);
  const actual = await sha256Hex(request.chunk);
  if (actual !== request.hash)
    throw new Error(
      `Chunk ${request.chunkIndex + 1} of ${request.totalChunks} failed its hash check.`,
    );
};
