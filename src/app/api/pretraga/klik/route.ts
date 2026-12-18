import { payloadClient } from '@/lib/payload/client';
import { logClick } from '@/lib/search/log';

/**
 * Which result somebody opened.
 *
 * It is written onto the row the search itself made, which carries no
 * identifier of any kind, so this adds nothing about the person either: a
 * path, a position in the list and what sort of thing it was. What it is
 * for is the admin page, where a question that finds plenty and is never
 * opened is the ranking getting it wrong.
 */
export async function POST(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    path?: unknown;
    position?: unknown;
    kind?: unknown;
  } | null;

  const id = typeof body?.id === 'string' ? body.id : '';
  const path = typeof body?.path === 'string' ? body.path : '';
  if (!id || !path) return new Response(null, { status: 204 });

  const payload = await payloadClient();
  await logClick(payload, id, {
    path,
    position: Number(body?.position ?? 0),
    kind: typeof body?.kind === 'string' ? body.kind : '',
  });

  return new Response(null, { status: 204 });
}

export const dynamic = 'force-dynamic';
