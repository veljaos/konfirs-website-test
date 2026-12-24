import { formatDate } from '@/lib/i18n/format';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { describeSigner } from '@/lib/academy/documents/worker';
import { maskPersonal } from '@/lib/academy/documents/personal';

/**
 * Add a signer by uploading something they signed.
 *
 * The file is not kept and nothing about the document matters: what is read
 * out of it is the certificate, and what is stored is its SHA-256, the
 * holder's name, the issuer and the validity. The personal number inside
 * the subject is masked by the worker before it is ever written down.
 *
 * Administrators only: who may sign a document is not an editor's decision.
 */
export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.includes('admin')) return new Response('Not found', { status: 404 });

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) {
    return Response.json({ ok: false, message: 'Pošaljite potpisan PDF.' });
  }

  const found = await describeSigner(Buffer.from(await file.arrayBuffer()));
  if (!found.ok) {
    return Response.json({
      ok: false,
      message:
        found.reason === 'no-signature'
          ? 'U tom fajlu nema potpisa.'
          : found.reason === 'not-configured'
            ? 'Pogon za dokumente nije podešen.'
            : `Fajl nije mogao da se pročita: ${found.detail ?? found.reason}`,
    });
  }

  const payload = await payloadClient();
  const already = await payload.find({
    collection: 'allowedSigners',
    where: { sha256: { equals: found.sha256 } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  if (already.docs[0]) {
    return Response.json({
      ok: true,
      message: `Taj sertifikat je već na listi: ${maskPersonal(found.holder)}.`,
    });
  }

  await payload.create({
    collection: 'allowedSigners',
    data: {
      sha256: found.sha256,
      // Masked again here, even though the worker already did it: a personal
      // number written into the database once cannot be taken back, and the
      // cost of the second pass is nothing.
      holder: maskPersonal(found.holder),
      issuer: maskPersonal(found.issuer),
      subject: maskPersonal(found.subject),
      notBefore: found.notBefore,
      notAfter: found.notAfter,
      active: true,
    },
    overrideAccess: true,
    context: { skipRevalidate: true },
  });

  return Response.json({
    ok: true,
    message: `Dodato: ${maskPersonal(found.holder)}, izdao ${maskPersonal(found.issuer)}, važi do ${formatDate(found.notAfter)}`,
  });
}

export const dynamic = 'force-dynamic';
