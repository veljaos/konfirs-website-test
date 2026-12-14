import { headers } from 'next/headers';
import { didDocument } from '@/lib/academy/badges/credential';
import { issuerKey, issuerKeyConfigured } from '@/lib/academy/badges/sign';
import { siteFromHost, siteOrigin } from '@/lib/site';

/**
 * `did:web:akademija.konfirs.com`, resolved.
 *
 * A badge names its issuer by DID, and a DID that begins `did:web` is
 * resolved by fetching exactly this file. It carries the public half of the
 * issuing key and nothing else.
 *
 * It answers on the Akademija only: no other host issues anything.
 */
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  const headerList = await headers();
  if (siteFromHost(headerList.get('host')) !== 'akademija') {
    return new Response('Not found', { status: 404 });
  }
  if (!issuerKeyConfigured()) {
    return new Response('The issuer key is not configured.', { status: 404 });
  }

  const origin = siteOrigin('akademija');
  const key = await issuerKey(`did:web:${new URL(origin).host}`);
  if (!key) return new Response('The issuer key is not configured.', { status: 404 });

  return Response.json(didDocument(origin, key.publicKeyMultibase), {
    headers: {
      'content-type': 'application/did+ld+json; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
}
