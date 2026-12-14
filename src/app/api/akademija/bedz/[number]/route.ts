import { payloadClient } from '@/lib/payload/client';
import { isWellFormed, normaliseNumber } from '@/lib/academy/documents/numbers';

/**
 * The badge itself, as a file.
 *
 * Anybody holding the number may download it: it is a credential about a
 * certificate that is already public on the verification page, and a badge
 * nobody can fetch is a badge nobody can check. A revoked one is still
 * served, because the revocation list is what says so, and a checker has to
 * be able to read both.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
): Promise<Response> {
  const { number } = await params;
  const clean = normaliseNumber(number);
  if (!isWellFormed(clean)) return new Response('Not found', { status: 404 });

  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { number: { equals: clean } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as
    | { kind?: string; status?: string; badge?: { credential?: unknown } }
    | undefined;

  const credential = row?.badge?.credential;
  if (
    !row ||
    row.kind !== 'sertifikat' ||
    row.status === 'queued' ||
    row.status === 'failed' ||
    typeof credential !== 'string' ||
    !credential
  ) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(credential, {
    headers: {
      'content-type': 'application/vc+ld+json; charset=utf-8',
      'content-disposition': `attachment; filename="${clean}.json"`,
      'cache-control': 'public, max-age=300',
    },
  });
}

export const dynamic = 'force-dynamic';
