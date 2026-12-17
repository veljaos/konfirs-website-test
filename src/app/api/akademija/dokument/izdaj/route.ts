import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { issueDocument, issueDocuments } from '@/lib/academy/documents/issue';
import { issuePotvrda } from '@/lib/academy/documents/issue-potvrda';

/**
 * The three things a person does to a document by hand.
 *
 * `issue` draws one for an enrolment that has none, which is how a learner
 * who finished before a training had a document set gets theirs. `reissue`
 * draws a new one after a name was corrected and marks the old number
 * replaced, because a document that was handed out is never edited. `revoke`
 * takes one out of use with a reason.
 *
 * All three are administrators' work and all three leave a trail.
 */
export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.includes('admin')) return new Response('Not found', { status: 404 });

  const body = (await request.json().catch(() => null)) as {
    action?: unknown;
    enrolment?: unknown;
    certificate?: unknown;
    holderName?: unknown;
    reason?: unknown;
  } | null;

  const payload = await payloadClient();

  if (body?.action === 'issue') {
    const enrolmentId = Number(body.enrolment);
    if (!Number.isInteger(enrolmentId)) return Response.json({ ok: false }, { status: 400 });
    const results = await issueDocuments({ enrolmentId });
    const good = results.filter((one) => one.ok);
    return Response.json(
      { ok: good.length > 0, documents: results },
      { status: good.length ? 200 : 422 },
    );
  }

  if (body?.action === 'reissue') {
    const certificateId = Number(body.certificate);
    if (!Number.isInteger(certificateId)) return Response.json({ ok: false }, { status: 400 });

    const row = (await payload
      .findByID({ collection: 'certificates', id: certificateId, depth: 0, overrideAccess: true })
      .catch(() => null)) as { enrolment?: unknown; holderName?: string; kind?: unknown } | null;
    const enrolmentId = Number(row?.enrolment);
    if (!row || !Number.isInteger(enrolmentId))
      return Response.json({ ok: false }, { status: 404 });

    // A Potvrda is reissued by drawing it again from Liro Folio; a Sertifikat
    // by the worker. The old one is marked as replaced either way, so a
    // corrected name never leaves two documents saying different things.
    if (row.kind === 'potvrda') {
      await payload.update({
        collection: 'certificates',
        id: certificateId,
        data: { status: 'replaced' } as never,
        overrideAccess: true,
      });
      const again = await issuePotvrda({ enrolmentId });
      return Response.json(again, { status: again.ok ? 200 : 422 });
    }

    const result = await issueDocument({
      enrolmentId,
      kind: 'sertifikat',
      replaces: certificateId,
      holderName: typeof body.holderName === 'string' ? body.holderName : (row.holderName ?? null),
    });
    return Response.json(result, { status: result.ok ? 200 : 422 });
  }

  if (body?.action === 'revoke') {
    const certificateId = Number(body.certificate);
    if (!Number.isInteger(certificateId)) return Response.json({ ok: false }, { status: 400 });
    await payload.update({
      collection: 'certificates',
      id: certificateId,
      data: {
        status: 'revoked',
        revocation: {
          at: new Date().toISOString(),
          reason: typeof body.reason === 'string' ? body.reason : null,
          by: viewer.id,
        },
      },
      overrideAccess: true,
    });
    return Response.json({ ok: true });
  }

  return Response.json({ ok: false }, { status: 400 });
}
