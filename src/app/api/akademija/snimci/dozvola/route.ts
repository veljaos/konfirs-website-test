import { mayPlay } from '../_play';

export const dynamic = 'force-dynamic';

/**
 * The question Caddy asks before it serves a recording: is this link good?
 *
 * It answers 204 or 403 and nothing else. The bytes never come through here;
 * Caddy sends them from the volume. The address being asked for is in the
 * header Caddy writes itself.
 */
export async function GET(request: Request): Promise<Response> {
  const verdict = await mayPlay(request.headers.get('x-forwarded-uri') ?? '');
  return new Response(null, { status: verdict.ok ? 204 : 403 });
}
