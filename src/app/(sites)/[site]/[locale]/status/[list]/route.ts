import { encodeList, revokedIndexes, statusListCredential } from '@/lib/academy/badges/status';
import { signCredential } from '@/lib/academy/badges/sign';
import { issuerDid } from '@/lib/academy/badges/credential';
import { siteOrigin } from '@/lib/site';

/**
 * The revocation list every badge points at.
 *
 * One bitstring, gzipped, in a credential of its own. It says nothing about
 * anybody: a verifier reads the one bit its badge names and learns only
 * whether that badge still stands.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ site: string; locale: string; list: string }> },
): Promise<Response> {
  const { site, list } = await params;
  // There is one list so far, and a badge names it by its number.
  if (site !== 'akademija' || !/^[1-9]\d{0,3}$/.test(list))
    return new Response('Not found', { status: 404 });

  const origin = siteOrigin('akademija');
  const credential = statusListCredential({
    origin,
    list,
    encodedList: encodeList(await revokedIndexes()),
  });

  const signed = await signCredential(credential, issuerDid(origin));
  return Response.json(signed.ok ? signed.credential : credential, {
    headers: {
      'content-type': 'application/vc+ld+json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

export const dynamic = 'force-dynamic';
