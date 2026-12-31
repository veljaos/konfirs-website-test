import type { BasePayload, PayloadRequest } from 'payload';
import { formatDay, formatMoney } from '@/lib/i18n/format';
import { relationId } from '@/lib/payload/ids';
import { calendarDay, today, type Day } from '@/lib/time/day';
import { rightOf } from './purchase';
import { refundOf, type Part, type PartReason, type Refund } from './rules';

type Row = Record<string, unknown>;

const all = { depth: 0, limit: 500, overrideAccess: true } as const;

/** How far each thing in the purchase had come by a moment. */
export async function progressOf(
  payload: BasePayload,
  order: Row,
  at: Date,
  req?: PayloadRequest,
): Promise<Part[]> {
  const { parts } = rightOf(order);
  return Promise.all(
    parts.map(async (part): Promise<Part> => {
      const same = { title: part.title, weight: part.weight, treatment: part.treatment };
      if (part.course === null) {
        const { docs } = await payload.find({
          collection: 'subscriptions',
          where: { order: { equals: order.id } },
          ...all,
          req,
        });
        const row = docs[0] as
          { validFrom?: string | null; validUntil?: string | null } | undefined;
        const from = row?.validFrom ? calendarDay(row.validFrom) : null;
        const until = row?.validUntil ? calendarDay(row.validUntil) : null;
        const day = calendarDay(at);
        const begun = from !== null && from <= day;
        return {
          ...same,
          unit: 'days',
          begun,
          // The day it began is a day it was used.
          done: begun && from ? daysBetween(from, day) + 1 : 0,
          total: from && until ? daysBetween(from, until) + 1 : 365,
        };
      }

      const [sessions, lessons, enrolments] = await Promise.all([
        payload.find({
          collection: 'liveSessions',
          where: { course: { equals: part.course } },
          ...all,
          req,
        }),
        payload.count({
          collection: 'lessons',
          where: {
            and: [{ course: { equals: part.course } }, { _status: { equals: 'published' } }],
          },
          overrideAccess: true,
          req,
        }),
        payload.find({
          collection: 'enrolments',
          where: { and: [{ order: { equals: order.id } }, { course: { equals: part.course } }] },
          ...all,
          req,
        }),
      ]);
      // Nobody got in, so nothing was performed for this buyer.
      if (!enrolments.docs.length) {
        return { ...same, unit: 'lessons', begun: false, done: 0, total: 0 };
      }

      if (sessions.docs.length) {
        const held = (sessions.docs as unknown as { startsAt: string; endsAt?: string | null }[])
          // One that has begun has been held for the buyer who was free to come.
          .filter((one) => Date.parse(one.endsAt ?? one.startsAt) <= at.getTime()).length;
        return {
          ...same,
          unit: 'lessons',
          begun: held > 0,
          done: held,
          total: sessions.docs.length,
        };
      }

      const progress = await payload.find({
        collection: 'lessonProgress',
        where: { enrolment: { in: enrolments.docs.map((one) => one.id) } },
        ...all,
        req,
      });
      const rows = progress.docs as unknown as { enrolment: unknown; status?: string }[];
      // Several people on one order: the one who came furthest counts.
      const done = Math.max(
        0,
        ...enrolments.docs.map(
          (one) =>
            rows.filter((row) => relationId(row.enrolment) === one.id && row.status === 'completed')
              .length,
        ),
      );
      return {
        ...same,
        unit: 'lessons',
        begun: rows.length > 0,
        done,
        total: lessons.totalDocs,
      };
    }),
  );
}

const daysBetween = (from: Day, to: Day): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** The calculation for one order and one statement. */
export async function calculate(
  payload: BasePayload,
  order: Row,
  statedAt: Date,
  req?: PayloadRequest,
): Promise<Refund> {
  const right = rightOf(order);
  return refundOf({
    paid: order.status === 'paid' ? Number(order.amount ?? 0) : 0,
    terms: right.terms,
    statedOn: calendarDay(statedAt) || today(),
    consent: right.consent,
    confirmed: right.contractSentAt !== null,
    parts: await progressOf(payload, order, statedAt, req),
  });
}

const WHY: Record<PartReason, (part: { done: number; total: number; unit: string }) => string> = {
  'not-begun': () => 'nije počelo, vraća se sve',
  'no-consent': () =>
    'počelo je, ali kupac to nije tražio, nije obavešten o pravu ili mu potvrda nije stigla: vraća se sve',
  'content-opened': () =>
    'digitalni sadržaj je otvoren uz saglasnost i poslatu potvrdu: ne vraća se ništa',
  performed: () => 'izvršeno je u celini, uz saglasnost: ne vraća se ništa',
  partly: ({ done, total, unit }) =>
    `${unit === 'days' ? 'iskorišćeno dana' : 'održano časova'}: ${String(done)} od ${String(total)}, zadržava se srazmerni deo`,
};

/** The calculation in words, for whoever is about to send the money. */
export function explain(refund: Refund): string {
  const lines = [
    refund.inTime
      ? `Izjava je stigla u roku. Poslednji dan je ${formatDay(refund.lastDay)}`
      : `Izjava je stigla posle roka, koji je istekao ${formatDay(refund.lastDay)}`,
    ...refund.parts.map(
      (part) =>
        `„${part.title}”, ${formatMoney(part.price)}: ${WHY[part.reason](part)}. Ostaje ${formatMoney(part.keep)}, vraća se ${formatMoney(part.back)}.`,
    ),
  ];
  if (!refund.inTime) lines.push('Po zakonu se zato ne vraća ništa. Možete da odlučite drugačije.');
  return lines.join('\n');
}
