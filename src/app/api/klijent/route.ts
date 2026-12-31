import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { isAdmin } from '@/lib/access';

export const dynamic = 'force-dynamic';

/** "Klijent Konfirsa" on every account of one company. Admins only. */
export async function POST(request: Request): Promise<NextResponse> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!isAdmin(user as never)) {
    return NextResponse.json({ error: 'Nije dozvoljeno.' }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as { pib?: unknown; on?: unknown } | null;
  const pib = String(body?.pib ?? '').trim();
  if (!/^\d{9}$/.test(pib) || typeof body?.on !== 'boolean') {
    return NextResponse.json({ error: 'PIB ima devet cifara.' }, { status: 400 });
  }
  const { docs } = await payload.find({
    collection: 'users',
    where: { and: [{ pib: { equals: pib } }, { konfirsClient: { not_equals: body.on } }] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  for (const one of docs) {
    await payload.update({
      collection: 'users',
      id: one.id,
      data: { konfirsClient: body.on },
      user,
      overrideAccess: true,
    });
  }
  return NextResponse.json({ count: docs.length });
}
