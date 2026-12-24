import { indexNowKey } from '@/lib/seo/index-now';
import { payloadClient } from '@/lib/payload/client';

/** The proof IndexNow asks for: a file named after the key, with the key in it. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> },
): Promise<Response> {
  const { key } = await params;
  const ours = await indexNowKey(await payloadClient());
  if (!ours || ours !== key) return new Response('Not found', { status: 404 });
  return new Response(ours, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
