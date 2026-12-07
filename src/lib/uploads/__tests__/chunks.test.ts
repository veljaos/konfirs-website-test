import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs/promises';
import type * as Chunks from '../chunks';
import os from 'node:os';
import path from 'node:path';

/**
 * The chunk store writes to the directory named by UPLOADS_DIR, which is read
 * once when the module loads. The variable is therefore set before the import,
 * which is why this module is imported dynamically.
 */
let chunks: typeof Chunks;
let root: string;

beforeAll(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), 'konfirs-uploads-'));
  process.env.UPLOADS_DIR = root;
  chunks = await import('../chunks');
});

afterAll(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

const bytes = (length: number, fill = 97): Uint8Array => new Uint8Array(length).fill(fill);

describe('what may be sent', () => {
  it('accepts the types on the list', () => {
    expect(chunks.isAllowedType('application/pdf', 'bilans.pdf')).toBe(true);
    expect(chunks.isAllowedType('text/csv', 'kartice.csv')).toBe(true);
  });

  it('accepts a known extension when the browser sends no type at all', () => {
    expect(chunks.isAllowedType('', 'bruto.xlsx')).toBe(true);
    expect(chunks.isAllowedType('', 'bruto.exe')).toBe(false);
  });

  it('refuses a type that is not on the list, whatever the name says', () => {
    expect(chunks.isAllowedType('application/x-msdownload', 'bilans.pdf')).toBe(false);
  });
});

describe('names', () => {
  it('keeps a label but never a path', () => {
    expect(chunks.safeLabel('../../etc/passwd')).toBe('passwd');
    expect(chunks.safeLabel('bruto bilans 2026.pdf')).toBe('bruto bilans 2026.pdf');
    expect(chunks.safeLabel('')).toBe('dokument');
  });

  it('strips control characters out of a label', () => {
    expect(chunks.safeLabel('bi\u0000lans\u001f.pdf')).toBe('bilans.pdf');
  });

  it('stores under the id, keeping only a plain extension', () => {
    const id = 'a'.repeat(32);
    expect(chunks.storedName(id, 'bilans.PDF')).toBe(`${id}.pdf`);
    expect(chunks.storedName(id, 'bilans')).toBe(id);
    expect(chunks.storedName(id, 'bilans.tar.gz')).toBe(`${id}.gz`);
  });

  it('only recognises ids it could have generated itself', () => {
    expect(chunks.isUploadId('a'.repeat(32))).toBe(true);
    expect(chunks.isUploadId('A'.repeat(32))).toBe(false);
    expect(chunks.isUploadId('../../../etc/passwd')).toBe(false);
    expect(chunks.isUploadId(null)).toBe(false);
  });
});

describe('a file in pieces', () => {
  it('goes up in order and comes back whole', async () => {
    const size = chunks.CHUNK_BYTES + 10;
    const pending = await chunks.begin({
      name: 'bruto.pdf',
      mimeType: 'application/pdf',
      size,
      chunks: 2,
    });
    expect(pending.chunks).toBe(2);

    const first = await chunks.append(pending.id, 0, bytes(chunks.CHUNK_BYTES));
    expect(first).toMatchObject({ ok: true });
    const second = await chunks.append(pending.id, 1, bytes(10, 98));
    expect(second.ok && second.pending.received).toBe(size);

    const { filePath, pending: done } = await chunks.finish(pending.id);
    expect(done.received).toBe(done.size);
    const data = await fs.readFile(filePath);
    expect(data.byteLength).toBe(size);
    expect(data.subarray(size - 10).every((byte) => byte === 98)).toBe(true);

    await chunks.discard(pending.id);
    await expect(chunks.finish(pending.id)).rejects.toThrow('unknown-upload');
  });

  it('refuses a chunk out of order and says where the file is', async () => {
    const pending = await chunks.begin({
      name: 'b.pdf',
      mimeType: 'application/pdf',
      size: 20,
      chunks: 1,
    });
    const jumped = await chunks.append(pending.id, 3, bytes(5));
    expect(jumped).toEqual({ ok: false, reason: 'out-of-order' });
    expect((await chunks.read(pending.id))?.received).toBe(0);
    await chunks.discard(pending.id);
  });

  it('refuses bytes beyond the size the browser declared', async () => {
    const pending = await chunks.begin({
      name: 'b.pdf',
      mimeType: 'application/pdf',
      size: 10,
      chunks: 1,
    });
    expect(await chunks.append(pending.id, 0, bytes(11))).toEqual({
      ok: false,
      reason: 'too-large',
    });
    await chunks.discard(pending.id);
  });

  it('refuses to begin an upload larger than the limit', async () => {
    await expect(
      chunks.begin({
        name: 'b.pdf',
        mimeType: 'application/pdf',
        size: 26 * 1024 * 1024,
        chunks: 1,
      }),
    ).rejects.toThrow('bad-size');
  });

  it('knows nothing of an id it did not issue', async () => {
    expect(await chunks.read('b'.repeat(32))).toBeNull();
    expect(await chunks.append('b'.repeat(32), 0, bytes(1))).toEqual({
      ok: false,
      reason: 'unknown-upload',
    });
  });
});

describe('sweeping', () => {
  it('removes what nobody finished and leaves what is fresh', async () => {
    const old = await chunks.begin({
      name: 'old.pdf',
      mimeType: 'application/pdf',
      size: 5,
      chunks: 1,
    });
    const fresh = await chunks.begin({
      name: 'new.pdf',
      mimeType: 'application/pdf',
      size: 5,
      chunks: 1,
    });

    const later = Date.now() + chunks.MAX_PENDING_AGE_MS + 1_000;
    // `fresh` is made to look newer than the cut-off by moving the clock we
    // pass in, not by waiting two hours.
    const meta = path.join(root, 'private', 'pending', `${fresh.id}.json`);
    const record = JSON.parse(await fs.readFile(meta, 'utf8')) as Record<string, unknown>;
    record.createdAt = new Date(later).toISOString();
    await fs.writeFile(meta, JSON.stringify(record), 'utf8');

    expect(await chunks.sweep(later)).toBe(1);
    expect(await chunks.read(old.id)).toBeNull();
    expect(await chunks.read(fresh.id)).not.toBeNull();
    await chunks.discard(fresh.id);
  });
});
