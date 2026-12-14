import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { CERTIFICATE_DIR } from '@/payload/upload-dirs';
import { isWellFormed, normaliseNumber } from '@/lib/academy/documents/numbers';
import { DOCUMENT_LANGUAGES } from '@/lib/academy/documents/worker';
import { serveFile } from '../../../_serve';

/**
 * One language version of a completion document.
 *
 * Only the person it was issued to, and an administrator. The verification
 * page says whether a number is valid and who holds it, which is as much as
 * a stranger gets; the file itself is theirs.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string; lang: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return new Response('Not found', { status: 404 });

  const { number, lang } = await params;
  const clean = normaliseNumber(number);
  if (!isWellFormed(clean)) return new Response('Not found', { status: 404 });
  if (!(DOCUMENT_LANGUAGES as readonly string[]).includes(lang)) {
    return new Response('Not found', { status: 404 });
  }

  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { number: { equals: clean } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as Record<string, unknown> | undefined;
  if (!row || row.status !== 'issued') return new Response('Not found', { status: 404 });

  const staff = viewer.roles.includes('admin') || viewer.roles.includes('editor');
  if (!staff && relationId(row.user) !== viewer.id) {
    return new Response('Not found', { status: 404 });
  }

  const version = ((row.versions ?? []) as { lang?: unknown; file?: unknown }[]).find(
    (entry) => String(entry.lang) === lang,
  );
  const fileId = relationId(version?.file);
  if (fileId === null) return new Response('Not found', { status: 404 });

  const file = (await payload
    .findByID({ collection: 'certificateFiles', id: fileId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { filename?: unknown; mimeType?: unknown } | null;
  if (!file) return new Response('Not found', { status: 404 });

  return serveFile(CERTIFICATE_DIR, file, 'attachment');
}
