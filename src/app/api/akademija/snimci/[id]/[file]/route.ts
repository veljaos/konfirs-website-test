import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { videoFolder } from '@/lib/academy/video/files';
import { mayPlay } from '../../_play';

export const dynamic = 'force-dynamic';

const TYPES: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.vtt': 'text/vtt; charset=utf-8',
};

/**
 * The same address, where there is no Caddy.
 *
 * On the server Caddy takes this path before the application sees it, so
 * nothing is streamed through Node there. On a developer's machine and in
 * the end-to-end run there is no Caddy, and a lesson has to play there too.
 * The check is the same one.
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const verdict = await mayPlay(`${url.pathname}${url.search}`);
  if (!verdict.ok) return new Response('Forbidden', { status: 403 });

  const file = path.join(videoFolder(verdict.id), verdict.file);
  const size = await fs.stat(file).then(
    (stat) => stat.size,
    () => null,
  );
  if (size === null) return new Response('Not found', { status: 404 });

  const headers = new Headers({
    'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream',
    'accept-ranges': 'bytes',
    'cache-control': 'private, max-age=14400',
    'x-content-type-options': 'nosniff',
  });
  const asked = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '');
  let start = 0;
  let end = size - 1;
  if (asked && (asked[1] || asked[2])) {
    if (asked[1]) {
      start = Number(asked[1]);
      if (asked[2]) end = Math.min(end, Number(asked[2]));
    } else {
      start = Math.max(0, size - Number(asked[2]));
    }
    if (start > end) {
      headers.set('content-range', `bytes */${String(size)}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set('content-range', `bytes ${String(start)}-${String(end)}/${String(size)}`);
  }
  headers.set('content-length', String(end - start + 1));
  return new Response(
    Readable.toWeb(createReadStream(file, { start, end })) as unknown as ReadableStream,
    { status: headers.has('content-range') ? 206 : 200, headers },
  );
}
