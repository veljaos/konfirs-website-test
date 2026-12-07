import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { headers } from 'next/headers';
import { accessVerdict } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import { track } from '@/lib/events/track';
import { payloadClient } from '@/lib/payload/client';
import { GENERATED_DIR, PRIVATE_DIR } from '@/payload/upload-dirs';
import { isSiteKey, siteFromHost, type SiteKey } from '@/lib/site';

/**
 * The only way to a file. Nothing under `data/uploads/generated` or
 * `data/uploads/private` is served by the web server, so a document is
 * reachable only through this route, which asks `lib/access` first and
 * records the download afterwards.
 *
 * `?priv=1` asks for a private upload instead of a document: a file somebody
 * sent us, which only they or staff may read back.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) return plain(400, 'Bad id');

  const url = new URL(request.url);
  const privateFile = url.searchParams.get('priv') === '1';
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const viewer = await currentViewer();
  const payload = await payloadClient();

  if (privateFile) {
    const row = (await payload
      .findByID({ collection: 'privateUploads', id: numericId, depth: 0, overrideAccess: true })
      .catch(() => null)) as Record<string, unknown> | null;
    if (!row) return plain(404, 'Not found');

    // A private upload is readable by the person who sent it and by staff.
    // Everyone else is told it does not exist rather than that it does.
    const owner = row.owner;
    const isOwner = viewer && owner !== null && Number(owner) === viewer.id;
    const isStaff = viewer?.roles.some((role) => role === 'admin' || role === 'editor');
    if (!isOwner && !isStaff) return plain(404, 'Not found');

    return serve(PRIVATE_DIR, row, site, 'attachment');
  }

  const document = (await payload
    .findByID({ collection: 'documents', id: numericId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!document) return plain(404, 'Not found');

  const verdict = accessVerdict(
    viewer,
    document as { access?: 'public' | 'email' | 'subscription' },
  );
  if (!verdict.allowed) {
    // The page behind this route says what is missing and why; the route only
    // has to be unambiguous about it.
    return plain(verdict.reason === 'login-required' ? 401 : 402, verdict.reason);
  }

  const response = await serve(GENERATED_DIR, document, site, 'attachment');

  if (response.ok) {
    // The count on the page is derived from the events, but the field is kept
    // in step so the admin list can be sorted by it without a query per row.
    await payload
      .update({
        collection: 'documents',
        id: numericId,
        data: { downloadCount: Number(document.downloadCount ?? 0) + 1 },
        overrideAccess: true,
        context: { skipRevalidate: true },
      })
      .catch(() => undefined);

    await track({
      kind: 'document_downloaded',
      site: isSiteKey(String(document.site)) ? (String(document.site) as SiteKey) : site,
      path: `/api/download/${numericId}`,
      meta: { document: String(document.slug ?? numericId), title: String(document.title ?? '') },
      user: viewer ? { id: viewer.id, eventTrackingConsent: viewer.eventTrackingConsent } : null,
    });
  }

  return response;
}

async function serve(
  directory: string,
  row: Record<string, unknown>,
  _site: SiteKey,
  disposition: 'inline' | 'attachment',
): Promise<Response> {
  const filename = typeof row.filename === 'string' ? row.filename : '';
  if (!filename) return plain(404, 'No file');

  // The filename comes from the database, but it reaches a path here, so it
  // is checked rather than trusted: a basename, and nothing above the folder.
  const safe = path.basename(filename);
  const full = path.join(directory, safe);
  if (path.dirname(path.resolve(full)) !== path.resolve(directory)) return plain(404, 'No file');

  let size = 0;
  try {
    size = statSync(full).size;
  } catch {
    return plain(404, 'No file');
  }

  const stream = Readable.toWeb(createReadStream(full)) as ReadableStream<Uint8Array>;

  return new Response(stream, {
    headers: {
      'content-type': typeof row.mimeType === 'string' ? row.mimeType : 'application/octet-stream',
      'content-length': String(size),
      'content-disposition': `${disposition}; filename*=UTF-8''${encodeURIComponent(safe)}`,
      // A file behind an access check must not sit in a shared cache.
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

function plain(status: number, body: string): Response {
  return new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
