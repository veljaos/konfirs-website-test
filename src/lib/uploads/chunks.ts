import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { MAX_UPLOAD_BYTES, UPLOAD_EXTENSIONS, UPLOAD_MIME_TYPES } from '@/lib/forms/kinds';
import { PRIVATE_DIR } from '@/payload/upload-dirs';

/**
 * Chunked uploads, on disk.
 *
 * A visitor sending a trial balance over a phone connection needs to be able
 * to see progress and to survive a dropped chunk, which one big POST does
 * not give them. So a file arrives in pieces: `begin` reserves a slot and
 * returns an id, each `append` writes one piece, and `finish` hands the
 * assembled file to Payload.
 *
 * The id is random and generated here. Nothing a browser sends is ever used
 * to build a path: the name it gives is kept as a label only.
 */

const PENDING_DIR = path.join(PRIVATE_DIR, 'pending');

export interface PendingUpload {
  id: string;
  /** The name the browser gave, for the label. Never used as a path. */
  name: string;
  mimeType: string;
  size: number;
  received: number;
  chunks: number;
  createdAt: string;
}

export const MAX_PENDING_AGE_MS = 2 * 60 * 60 * 1000;

/** The piece size the browser must use, so the server can tell where it is. */
export const CHUNK_BYTES = 1024 * 1024;

export function isAllowedType(mimeType: string, filename: string): boolean {
  if ((UPLOAD_MIME_TYPES as readonly string[]).includes(mimeType)) return true;
  // A browser sometimes sends an empty or generic type for a CSV; the
  // extension is then the only evidence there is, so it is accepted on its
  // own and Payload checks the type again when the file is stored.
  const extension = path.extname(filename).toLowerCase();
  return (UPLOAD_EXTENSIONS as readonly string[]).includes(extension) && mimeType === '';
}

/** A label a person will read in the admin. Not a path, and never trusted as one. */
export function safeLabel(filename: string): string {
  const base = path.basename(filename).replace(/[\u0000-\u001f\u007f]/g, '');
  return base.slice(0, 180) || 'dokument';
}

/**
 * The name the file gets on disk: random, so two visitors sending
 * `bilans.pdf` cannot collide and so nothing a browser says reaches a path.
 */
export function storedName(id: string, filename: string): string {
  const extension = path.extname(filename).toLowerCase().slice(0, 12);
  return `${id}${/^\.[a-z0-9]+$/.test(extension) ? extension : ''}`;
}

async function metaPath(id: string): Promise<string> {
  await fs.mkdir(PENDING_DIR, { recursive: true });
  return path.join(PENDING_DIR, `${id}.json`);
}

function dataPath(id: string): string {
  return path.join(PENDING_DIR, `${id}.part`);
}

/** Ids are hex strings we generated; anything else is refused before any path is built. */
export function isUploadId(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^[0-9a-f]{32}$/.test(value);
}

export async function begin(input: {
  name: string;
  mimeType: string;
  size: number;
  chunks: number;
}): Promise<PendingUpload> {
  if (!Number.isInteger(input.size) || input.size <= 0 || input.size > MAX_UPLOAD_BYTES) {
    throw new Error('bad-size');
  }
  const id = randomBytes(16).toString('hex');
  const pending: PendingUpload = {
    id,
    name: safeLabel(input.name),
    mimeType: input.mimeType,
    size: input.size,
    received: 0,
    chunks: input.chunks,
    createdAt: new Date().toISOString(),
  };
  await fs.writeFile(await metaPath(id), JSON.stringify(pending), 'utf8');
  await fs.writeFile(dataPath(id), '');
  return pending;
}

export async function read(id: string): Promise<PendingUpload | null> {
  try {
    const raw = await fs.readFile(await metaPath(id), 'utf8');
    return JSON.parse(raw) as PendingUpload;
  } catch {
    return null;
  }
}

/**
 * Append one chunk. Chunks must arrive in order; a browser that retries a
 * chunk sends the same index again, which is refused rather than written
 * twice, so the caller knows to carry on from where the file actually is.
 */
export async function append(
  id: string,
  index: number,
  chunk: Uint8Array,
): Promise<{ ok: true; pending: PendingUpload } | { ok: false; reason: string }> {
  const pending = await read(id);
  if (!pending) return { ok: false, reason: 'unknown-upload' };
  // The size was declared at `begin`, so a file that grows past it is a
  // browser contradicting itself, and the extra bytes are refused rather
  // than written.
  if (pending.received + chunk.byteLength > pending.size) {
    return { ok: false, reason: 'too-large' };
  }

  const expected = Math.floor(pending.received / CHUNK_BYTES);
  if (index !== expected) return { ok: false, reason: 'out-of-order' };

  // Two requests for the same index can both pass the check above before
  // either writes. The file's own length is the only thing that cannot be
  // raced, so it decides.
  const onDisk = await fs.stat(dataPath(id)).catch(() => null);
  if (!onDisk || onDisk.size !== pending.received) return { ok: false, reason: 'out-of-order' };

  await fs.appendFile(dataPath(id), chunk);

  const next: PendingUpload = { ...pending, received: pending.received + chunk.byteLength };
  await fs.writeFile(await metaPath(id), JSON.stringify(next), 'utf8');
  return { ok: true, pending: next };
}

export async function finish(id: string): Promise<{ filePath: string; pending: PendingUpload }> {
  const pending = await read(id);
  if (!pending) throw new Error('unknown-upload');
  return { filePath: dataPath(id), pending };
}

export async function discard(id: string): Promise<void> {
  await Promise.all([
    fs.rm(dataPath(id), { force: true }),
    fs.rm(path.join(PENDING_DIR, `${id}.json`), { force: true }),
  ]);
}

/**
 * Pieces of files nobody finished sending. Called when a new upload begins,
 * so an abandoned one cannot sit on the disk indefinitely.
 */
export async function sweep(now: number = Date.now()): Promise<number> {
  let removed = 0;
  let entries: string[] = [];
  try {
    entries = await fs.readdir(PENDING_DIR);
  } catch {
    return 0;
  }

  for (const entry of entries) {
    if (!entry.endsWith('.json')) continue;
    const id = entry.slice(0, -5);
    if (!isUploadId(id)) continue;
    const pending = await read(id);
    if (!pending) continue;
    if (now - new Date(pending.createdAt).getTime() > MAX_PENDING_AGE_MS) {
      await discard(id);
      removed += 1;
    }
  }
  return removed;
}
