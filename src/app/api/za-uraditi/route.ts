import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { z } from 'zod';
import config from '@payload-config';
import type { Role } from '@/lib/access';
import { addDays, dayStart, isDay, today } from '@/lib/time/day';
import { changeState, todoList, visibleTo } from '@/lib/todo/list';

export const dynamic = 'force-dynamic';

const asked = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('postpone'),
    key: z.string().max(200),
    until: z.string().refine(isDay),
  }),
  z.object({ action: z.literal('return'), key: z.string().max(200) }),
  z.object({
    action: z.literal('give'),
    key: z.string().max(200),
    to: z.number().int().nullable(),
  }),
  z.object({ action: z.literal('done'), key: z.string().max(200) }),
]);

const no = (error: string, status: number) => NextResponse.json({ error }, { status });

/** What a person does with a row: another day, another person, finished. */
export async function POST(request: Request): Promise<NextResponse> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  const viewer = user as unknown as { id: number; roles?: Role[] | null } | null;
  const body = asked.safeParse(await request.json().catch(() => null));
  if (!body.success) return no('Nije uspelo. Osvežite stranu.', 400);

  // Only a row that is on the list right now, and on this person's list.
  const { items } = await todoList(payload);
  const item = visibleTo(items, viewer).find((one) => one.key === body.data.key);
  if (!item) return no('Taj red više nije na listi.', 404);

  switch (body.data.action) {
    case 'postpone': {
      const { until } = body.data;
      if (until <= today() || until > addDays(today(), 366)) {
        return no('Izaberite dan posle današnjeg, najviše godinu dana unapred.', 400);
      }
      await changeState(payload, item.key, { until: dayStart(until).toISOString() });
      break;
    }
    case 'return':
      await changeState(payload, item.key, { until: null });
      break;
    case 'give': {
      const { to } = body.data;
      if (to !== null) {
        const person = await payload
          .findByID({ collection: 'users', id: to, depth: 0, overrideAccess: true })
          .catch(() => null);
        if (!person?.roles?.some((role) => role === 'admin' || role === 'editor')) {
          return no('Ta osoba ne može da otvori admin.', 400);
        }
      }
      await changeState(payload, item.key, { assignedTo: to });
      break;
    }
    case 'done': {
      if (!item.closable) return no('Ovaj red se zatvara sam, kada posao bude gotov.', 400);
      if (item.kind === 'own') {
        await payload.update({
          collection: 'tasks',
          id: Number(item.key.split(':')[1]),
          data: { done: true },
          overrideAccess: true,
        });
      } else {
        await changeState(payload, item.key, { closed: true });
      }
      break;
    }
  }
  return NextResponse.json({ ok: true });
}
