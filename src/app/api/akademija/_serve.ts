import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';

/**
 * Serving a file that lives outside anything the web server points at.
 *
 * The filename comes from the database, but it reaches a path here, so it is
 * checked rather than trusted: a basename, and nothing that resolves above
 * the directory it is supposed to be in.
 */
export function serveFile(
  directory: string,
  row: { filename?: unknown; mimeType?: unknown },
  disposition: 'inline' | 'attachment',
): Response {
  const filename = typeof row.filename === 'string' ? row.filename : '';
  if (!filename) return new Response('No file', { status: 404 });

  const safe = path.basename(filename);
  const full = path.join(directory, safe);
  if (path.dirname(path.resolve(full)) !== path.resolve(directory)) {
    return new Response('No file', { status: 404 });
  }

  let size = 0;
  try {
    size = statSync(full).size;
  } catch {
    return new Response('No file', { status: 404 });
  }

  const stream = Readable.toWeb(createReadStream(full)) as ReadableStream<Uint8Array>;

  return new Response(stream, {
    headers: {
      'content-type': typeof row.mimeType === 'string' ? row.mimeType : 'application/octet-stream',
      'content-length': String(size),
      'content-disposition': `${disposition}; filename*=UTF-8''${encodeURIComponent(safe)}`,
      // A file behind an access check must never sit in a shared cache.
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}
