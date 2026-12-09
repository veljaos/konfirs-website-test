import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { CERTIFICATE_DIR } from '@/payload/upload-dirs';
import { serveFile } from '../../_serve';

/**
 * Downloading a completion document.
 *
 * Only the person it was issued to, and an administrator. Not the public:
 * the verification page says whether a number is valid and who holds it, and
 * that is as much as a stranger gets. A document that is still waiting for
 * its signature is not here at all.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return new Response('Not found', { status: 404 });

  const { number } = await params;
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { number: { equals: number } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as Record<string, unknown> | undefined;
  if (!row || row.status !== 'issued') return new Response('Not found', { status: 404 });

  const admin = viewer.roles.includes('admin');
  if (!admin && relationId(row.user) !== viewer.id) {
    return new Response('Not found', { status: 404 });
  }

  const fileId = relationId(row.file);
  if (fileId === null) return new Response('Not found', { status: 404 });

  const file = (await payload
    .findByID({ collection: 'certificateFiles', id: fileId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { filename?: unknown; mimeType?: unknown } | null;
  if (!file) return new Response('Not found', { status: 404 });

  return serveFile(CERTIFICATE_DIR, file, 'attachment');
}
