import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { payloadClient } from '@/lib/payload/client';
import { readRange } from '@/lib/programs';
import { PROGRAM_DIR } from '@/payload/upload-dirs';

export const dynamic = 'force-dynamic';

/**
 * A build, downloaded.
 *
 * It goes through a route rather than straight off the volume for two
 * reasons. A download can be counted, which is a number Veljko wants and a
 * visitor does not pay for: no address and no account is written anywhere,
 * only a counter on the file itself. And a download can be resumed, which
 * matters when an installer is three hundred megabytes and somebody is on a
 * train: the route answers a Range request, so a browser picks up where it
 * left off instead of starting again.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  const fileId = Number(id);
  if (!Number.isInteger(fileId) || fileId < 1) return new Response('Bad id', { status: 400 });

  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'programFiles', id: fileId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { filename?: unknown; mimeType?: unknown } | null;
  if (!row?.filename || typeof row.filename !== 'string') {
    return new Response('No file', { status: 404 });
  }

  const safe = path.basename(row.filename);
  const full = path.join(PROGRAM_DIR, safe);
  if (path.dirname(path.resolve(full)) !== path.resolve(PROGRAM_DIR)) {
    return new Response('No file', { status: 404 });
  }

  let size = 0;
  try {
    size = statSync(full).size;
  } catch {
    return new Response('No file', { status: 404 });
  }

  const type = typeof row.mimeType === 'string' ? row.mimeType : 'application/octet-stream';
  const headers: Record<string, string> = {
    'content-type': type,
    'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(safe)}`,
    'accept-ranges': 'bytes',
    'x-content-type-options': 'nosniff',
    // A build never changes under its own address, so it may be cached for
    // a long time; a new version is a new file.
    'cache-control': 'public, max-age=86400',
  };

  const range = readRange(request.headers.get('range'), size);
  if (range === 'bad') {
    return new Response(null, {
      status: 416,
      headers: { 'content-range': `bytes */${String(size)}`, 'accept-ranges': 'bytes' },
    });
  }

  // Counted once per download that starts, not once per range: a resumed
  // download is the same download.
  if (!range) void count(fileId);

  const stream = Readable.toWeb(
    createReadStream(full, range ? { start: range.start, end: range.end } : undefined),
  ) as ReadableStream<Uint8Array>;

  if (range) {
    return new Response(stream, {
      status: 206,
      headers: {
        ...headers,
        'content-length': String(range.end - range.start + 1),
        'content-range': `bytes ${String(range.start)}-${String(range.end)}/${String(size)}`,
      },
    });
  }

  return new Response(stream, { headers: { ...headers, 'content-length': String(size) } });
}

/**
 * One more download of this file.
 *
 * The counter sits on the release's file row. Nothing else is written: no
 * address, no account, no time. A number is what Veljko asked for, and a
 * number is all a visitor pays for it.
 */
async function count(fileId: number): Promise<void> {
  try {
    const payload = await payloadClient();
    const found = await payload.find({
      collection: 'releases',
      where: { 'files.file': { equals: fileId } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const release = found.docs[0] as unknown as
      { id: number | string; files?: Record<string, unknown>[] } | undefined;
    if (!release?.files) return;

    const files = release.files.map((entry) =>
      Number(entry.file) === fileId
        ? { ...entry, downloads: Number(entry.downloads ?? 0) + 1 }
        : entry,
    );
    await payload.update({
      collection: 'releases',
      id: release.id,
      data: { files } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  } catch {
    // A counter is not worth failing a download for.
  }
}
