import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { CERTIFICATE_DIR } from '@/payload/upload-dirs';
import { serveFile } from '../../../_serve';

/**
 * The certificate as it will look, before it is signed.
 *
 * Somebody who has just passed an exam wants to see the thing they passed
 * for, and what they are waiting for is a signature rather than a document:
 * the rendered PDF already exists, it simply has nobody's signature on it
 * yet. So it is shown, opened in the browser rather than downloaded, and the
 * screen that links here says plainly that it is a sample waiting for the
 * signature.
 *
 * Only its holder, and only while it is unsigned: once the document is
 * issued, the real one is at the address without `/pregled` and this one
 * answers nothing, so an unsigned copy can never be passed off as the
 * finished certificate.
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
  if (!row || row.status === 'issued' || row.status === 'revoked') {
    return new Response('Not found', { status: 404 });
  }

  const staff = viewer.roles.includes('admin') || viewer.roles.includes('editor');
  if (!staff && relationId(row.user) !== viewer.id) {
    return new Response('Not found', { status: 404 });
  }

  const versions = (row.versions ?? []) as { lang?: unknown; unsignedFile?: unknown }[];
  const chosen =
    versions.find((version) => String(version.lang) === String(row.locale ?? 'sr-Latn')) ??
    versions.find((version) => relationId(version.unsignedFile) !== null);
  const fileId = relationId(chosen?.unsignedFile);
  if (fileId === null) return new Response('Not found', { status: 404 });

  const file = (await payload
    .findByID({ collection: 'certificateFiles', id: fileId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { filename?: unknown; mimeType?: unknown } | null;
  if (!file) return new Response('Not found', { status: 404 });

  return serveFile(CERTIFICATE_DIR, file, 'inline');
}
