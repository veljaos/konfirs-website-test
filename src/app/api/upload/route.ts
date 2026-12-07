import { headers } from 'next/headers';
import {
  append,
  begin,
  CHUNK_BYTES,
  discard,
  finish,
  isAllowedType,
  isUploadId,
  read,
  safeLabel,
  storedName,
  sweep,
} from '@/lib/uploads/chunks';
import { MAX_UPLOAD_BYTES } from '@/lib/forms/kinds';
import { payloadClient } from '@/lib/payload/client';
import { currentViewer } from '@/lib/auth/viewer';
import { relationId } from '@/lib/payload/ids';
import type { PrivateUpload } from '@/payload-types';

/**
 * Where a questionnaire's documents arrive, a megabyte at a time.
 *
 * Three actions, chosen by `?action=`:
 *   begin   — says what is coming, gets an id back
 *   append  — one piece, raw in the body, with its index
 *   finish  — the file is complete; Payload stores it and the row's id comes
 *             back, which is what the form sends on with the answers
 *
 * There is no session here on purpose: a visitor attaches documents before
 * they have an account. What stands in for one is that an id is random and
 * unguessable, the row is created with no owner until the form is submitted,
 * and nothing under this directory is ever served without an access check
 * (see /api/download). The scan hook the brief asks for is marked below.
 */
export const dynamic = 'force-dynamic';

const MAX_CHUNKS = Math.ceil(MAX_UPLOAD_BYTES / CHUNK_BYTES) + 1;

export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const action = url.searchParams.get('action');

  if (action === 'begin') return beginUpload(request);
  if (action === 'append') return appendChunk(request, url);
  if (action === 'finish') return finishUpload(url);
  if (action === 'cancel') return cancelUpload(url);

  return json(400, { error: 'unknown-action' });
}

async function beginUpload(request: Request): Promise<Response> {
  let body: { name?: unknown; type?: unknown; size?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json(400, { error: 'bad-request' });
  }

  const name = typeof body.name === 'string' ? safeLabel(body.name) : '';
  const mimeType = typeof body.type === 'string' ? body.type : '';
  const size = Number(body.size);

  if (!name) return json(400, { error: 'no-name' });
  if (!Number.isInteger(size) || size <= 0) return json(400, { error: 'no-size' });
  if (size > MAX_UPLOAD_BYTES) return json(413, { error: 'too-large' });
  if (!isAllowedType(mimeType, name)) return json(415, { error: 'type-not-allowed' });

  // An upload nobody finished must not sit on the disk. Swept here rather
  // than on a timer, because this is the moment we know someone is using it.
  await sweep().catch(() => 0);

  const chunks = Math.ceil(size / CHUNK_BYTES);
  if (chunks > MAX_CHUNKS) return json(413, { error: 'too-large' });

  const pending = await begin({ name, mimeType, size, chunks });
  return json(200, { id: pending.id, chunkBytes: CHUNK_BYTES, chunks: pending.chunks });
}

async function appendChunk(request: Request, url: URL): Promise<Response> {
  const id = url.searchParams.get('id');
  const index = Number(url.searchParams.get('index'));
  if (!isUploadId(id)) return json(400, { error: 'bad-id' });
  if (!Number.isInteger(index) || index < 0) return json(400, { error: 'bad-index' });

  const body = await request.arrayBuffer();
  if (body.byteLength === 0) return json(400, { error: 'empty-chunk' });
  if (body.byteLength > CHUNK_BYTES) return json(413, { error: 'chunk-too-large' });

  const result = await append(id, index, new Uint8Array(body));
  if (!result.ok) {
    const pending = await read(id);
    return json(result.reason === 'too-large' ? 413 : 409, {
      error: result.reason,
      received: pending?.received ?? 0,
    });
  }

  return json(200, { received: result.pending.received, size: result.pending.size });
}

async function finishUpload(url: URL): Promise<Response> {
  const id = url.searchParams.get('id');
  if (!isUploadId(id)) return json(400, { error: 'bad-id' });

  const askedFor = url.searchParams.get('askedFor');

  let assembled: Awaited<ReturnType<typeof finish>>;
  try {
    assembled = await finish(id);
  } catch {
    return json(404, { error: 'unknown-upload' });
  }

  const { filePath, pending } = assembled;
  if (pending.received !== pending.size) {
    return json(409, { error: 'incomplete', received: pending.received, size: pending.size });
  }

  const viewer = await currentViewer();
  const payload = await payloadClient();

  try {
    const created = await payload.create({
      collection: 'privateUploads',
      data: {
        // The owner is set only when the sender is signed in; the form sets
        // the lead afterwards. Until then the row belongs to nobody, which is
        // why the download route answers 404 to everyone for it.
        owner: viewer ? relationId(viewer.id) : null,
        askedFor: isAskedFor(askedFor) ? askedFor : undefined,
        // The virus scan the brief asks for hooks in here. Nothing scans in
        // v1, so the status says exactly that rather than claiming "clean".
        scanStatus: 'not-scanned',
        originalName: pending.name,
      },
      file: {
        data: await readFileBuffer(filePath),
        name: storedName(pending.id, pending.name),
        mimetype: pending.mimeType || 'application/octet-stream',
        size: pending.received,
      },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });

    await discard(id);
    return json(200, { id: created.id, name: pending.name, size: pending.received });
  } catch (error) {
    await discard(id).catch(() => undefined);
    console.error('[upload] not stored:', error instanceof Error ? error.message : error);
    // Payload checks the file itself, not only its name: a PDF without an
    // xref table is refused here. That is the sender's file being wrong, not
    // the server failing, so it is said as such.
    if (error instanceof Error && error.name === 'ValidationError') {
      return json(422, { error: 'rejected' });
    }
    return json(500, { error: 'not-stored' });
  }
}

async function cancelUpload(url: URL): Promise<Response> {
  const id = url.searchParams.get('id');
  if (!isUploadId(id)) return json(400, { error: 'bad-id' });
  await discard(id);
  return json(200, { cancelled: true });
}

async function readFileBuffer(filePath: string): Promise<Buffer> {
  const fs = await import('node:fs/promises');
  return fs.readFile(filePath);
}

/**
 * The ask a file answers, as the collection spells it. Typed from the
 * collection so that renaming an option there fails here rather than silently
 * dropping the label.
 */
type AskedFor = NonNullable<PrivateUpload['askedFor']>;

function isAskedFor(value: string | null): value is AskedFor {
  return (
    value === 'bruto-bilans' ||
    value === 'bilans' ||
    value === 'prijave' ||
    value === 'ugovor' ||
    value === 'kartice' ||
    value === 'other'
  );
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export async function GET(): Promise<Response> {
  // A GET tells a browser what the rules are before it starts, which is what
  // the form asks for when the page loads.
  await headers();
  return json(200, { chunkBytes: CHUNK_BYTES, maxBytes: MAX_UPLOAD_BYTES });
}
