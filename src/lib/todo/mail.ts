import type { Payload } from 'payload';
import { reminderEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { siteOrigin } from '@/lib/site';
import { calendarDay, type Day } from '@/lib/time/day';
import { changeState, todoList, type TodoSettings } from './list';
import { alertsDue, bandOf, digestDue, dueWords, forDigest, type Band, type Item } from './rules';
import { TODO_TAG } from './tag';

const LAST = 'todo-morning';
const DAY = 86_400_000;

/** Whose inbox a row goes to: the person it was given to, the kind, everybody. */
export function addressFor(
  item: Item,
  settings: TodoSettings,
  people: Map<number, string>,
): string {
  const person = item.owner === null ? undefined : people.get(item.owner);
  return person ?? settings.kinds[item.kind].to ?? settings.address;
}

export function byAddress(
  items: Item[],
  settings: TodoSettings,
  people: Map<number, string>,
): Map<string, Item[]> {
  const out = new Map<string, Item[]>();
  for (const one of items) {
    if (!settings.kinds[one.kind].mail) continue;
    const to = addressFor(one, settings, people);
    out.set(to, [...(out.get(to) ?? []), one]);
  }
  return out;
}

/** The message: what, a first name at most, by when, and one link. */
export function reminder(items: Item[], now: Date, most: number, morning: boolean) {
  const count = (band: Band) => items.filter((one) => bandOf(one.due, now) === band).length;
  const said = [
    ['kasni', count('late')],
    ['danas', count('today')],
    ['ove nedelje', count('week')],
  ]
    .filter(([, many]) => Number(many) > 0)
    .map(([word, many]) => `${String(word)} ${String(many)}`)
    .join(', ');
  const admin = `${siteOrigin('www')}/admin`;
  return reminderEmail({
    subject: morning
      ? `Za uraditi: ${said || String(items.length)}`
      : `Traži pažnju: ${items[0]?.what ?? ''}`,
    title: morning ? 'Za uraditi' : 'Ovo ne čeka jutro',
    rows: items.slice(0, most).map((one) => ({
      what: one.what,
      name: one.firstName ?? '',
      due: dueWords(one.due, now),
      late: bandOf(one.due, now) === 'late',
      href: `${siteOrigin('www')}${one.href}`,
    })),
    more: Math.max(0, items.length - most),
    href: admin,
  });
}

/**
 * Runs every five minutes. What does not wait goes at once and is marked, so
 * it is said a single time; the morning list goes on the first run after
 * eight on a working day, whether the clock has just changed or the server
 * was down until nine.
 */
export async function sendReminders(
  payload: Payload,
  now: Date = new Date(),
): Promise<{ morning: number; atOnce: number; failed: number }> {
  const out = { morning: 0, atOnce: 0, failed: 0 };
  const { items, settings, holidays } = await todoList(payload, now);
  const people = await addresses(payload, items);

  if (settings.atOnce) {
    const urgent = items.filter((one) => alertsDue(one, now).length > 0);
    for (const [to, theirs] of byAddress(urgent, settings, people)) {
      const message = reminder(theirs, now, settings.most, false);
      const sent = await deliver({ to, tag: TODO_TAG, ...message });
      if (!sent.delivered) {
        out.failed += 1;
        continue;
      }
      out.atOnce += 1;
      for (const one of theirs) {
        const mailed = [...one.mailed, ...alertsDue(one, now)];
        await changeState(payload, one.key, { mailed });
      }
    }
  }

  const today = calendarDay(now);
  const last = await payload.kv.get<{ day?: Day; left?: string[] }>(LAST);
  // Once a day. The second time round only for an inbox that was not reached.
  const retry = last?.day === today ? (last.left ?? []) : null;
  if (
    settings.morning &&
    (retry === null || retry.length > 0) &&
    digestDue({ now, time: settings.time, holidays })
  ) {
    const left: string[] = [];
    const mine = byAddress(forDigest(items, now, holidays), settings, people);
    for (const [to, theirs] of mine) {
      if (retry && !retry.includes(to)) continue;
      const message = reminder(theirs, now, settings.most, true);
      const sent = await deliver({ to, tag: TODO_TAG, ...message });
      if (sent.delivered) out.morning += 1;
      else left.push(to);
    }
    out.failed += left.length;
    await payload.kv.set(LAST, { day: today, left });
    if (!retry) await tidy(payload, now);
  }
  return out;
}

async function addresses(payload: Payload, items: Item[]): Promise<Map<number, string>> {
  const ids = [...new Set(items.map((one) => one.owner))].filter((id): id is number => id !== null);
  if (!ids.length) return new Map();
  const { docs } = await payload.find({
    collection: 'users',
    where: { id: { in: ids } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return new Map(docs.map((one) => [one.id, one.email]));
}

/** Once a day: what nobody will ever read again. */
async function tidy(payload: Payload, now: Date): Promise<void> {
  const before = (days: number) => new Date(now.getTime() - days * DAY).toISOString();
  await payload.delete({
    collection: 'undeliveredMail',
    where: { createdAt: { less_than: before(90) } },
    overrideAccess: true,
  });
  await payload.delete({
    collection: 'todoStates',
    where: { updatedAt: { less_than: before(400) } },
    overrideAccess: true,
  });
  await payload.db.deleteMany({
    collection: 'payload-jobs',
    where: {
      and: [{ hasError: { not_equals: true } }, { completedAt: { less_than: before(30) } }],
    },
  });
}
