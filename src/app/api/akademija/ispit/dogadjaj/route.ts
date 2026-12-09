import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { PROCTOR_FLAGS } from '@/lib/academy/model';
import { recordFlag } from '@/lib/academy/proctor/record';

/**
 * One flag from the watcher, while the attempt is being sat.
 *
 * This is a route rather than a server action on purpose: flags arrive every
 * few seconds, and a server action would revalidate the page under a learner
 * who is in the middle of a question. It also means the last flag before a
 * window closes can be sent with `keepalive`.
 *
 * Nothing here can fail an attempt. The worst answer is `{ ok: false }`.
 */

const bodySchema = z.object({
  attempt: z.coerce.number().int().positive(),
  flag: z.enum(PROCTOR_FLAGS),
  seconds: z.coerce.number().min(0).max(100_000).optional(),
  detail: z.string().max(200).optional(),
});

export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return Response.json({ ok: false }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });

  const result = await recordFlag({ ...parsed.data, userId: viewer.id });
  return Response.json(result);
}
