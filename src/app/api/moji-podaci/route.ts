import { currentViewer } from '@/lib/auth/viewer';
import { personalData } from '@/lib/account/export';
import { payloadClient } from '@/lib/payload/client';
import { today } from '@/lib/time/day';

/**
 * A copy of everything we hold about the reader, as one JSON file.
 *
 * It is a route rather than a server action because the answer is a file: a
 * browser downloads it and the reader keeps it. There is no id in the
 * address — the session says who is asking, so nobody can ask for anybody
 * else's.
 */
export async function GET(): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) {
    return new Response('Prijavite se.', {
      status: 401,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  const payload = await payloadClient();
  const data = await personalData(payload, { id: viewer.id, email: viewer.email });
  const day = today();

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': `attachment; filename="konfirs-moji-podaci-${day}.json"`,
      'cache-control': 'no-store',
    },
  });
}
