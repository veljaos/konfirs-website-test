import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload, type Where } from 'payload';
import config from '@payload-config';
import { parse } from 'qs-esm';
import { markRead, unreadCollections } from '@/lib/payload/unread';

export const dynamic = 'force-dynamic';

/**
 * "Pročitano", on the rows ticked in a list. Only rows the person may edit:
 * the same question Payload asks before it would let them open the form.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) return NextResponse.json({ error: 'Nije dozvoljeno.' }, { status: 403 });

  const body = (await request.json().catch(() => null)) as {
    collection?: unknown;
    ids?: unknown;
    query?: unknown;
  } | null;
  const known = unreadCollections(payload).find((one) => one.slug === body?.collection);
  if (!known) return NextResponse.json({ error: 'Nepoznata zbirka.' }, { status: 400 });

  // Either the rows by name, or everything the list is showing, which
  // Payload's own "select all" describes as a query.
  const asked: Where =
    typeof body?.query === 'string'
      ? ((parse(body.query.replace(/^\?/, ''), { depth: 10 }).where as Where | undefined) ?? {})
      : {
          id: {
            in: (Array.isArray(body?.ids) ? body.ids : []).map(Number).filter(Number.isInteger),
          },
        };

  const access = await payload.config.collections
    .find((one) => one.slug === known.slug)
    ?.access.update({ req: { user, payload } as never });
  if (!access) return NextResponse.json({ error: 'Nije dozvoljeno.' }, { status: 403 });

  const { docs } = await payload.find({
    collection: known.slug as never,
    where: { and: [asked, ...(access === true ? [] : [access])] } as never,
    pagination: false,
    depth: 0,
    select: {} as never,
    overrideAccess: true,
  });
  const count = await markRead(
    payload,
    known.slug,
    docs.map((doc) => Number((doc as { id: number | string }).id)),
  );
  return NextResponse.json({ count });
}
