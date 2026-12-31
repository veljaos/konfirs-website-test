import { createHash, createHmac, randomBytes } from 'node:crypto';
import type { BasePayload, PayloadRequest } from 'payload';
import { correctionEmail, followUpEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { tokensMatch } from '@/lib/newsletter/tokens';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { relationId } from '@/lib/payload/ids';
import { siteOrigin } from '@/lib/site';
import { addDays, calendarDay, dayStart, today } from '@/lib/time/day';
import { clockTime } from '@/lib/time/working-days';
import { seedFrom } from './exam/draw';
import { openAttempt, type AttemptRow } from './exam/attempt';
import { fromBank } from './exam/pool';
import { DEFAULT_PASS_MARK } from './model';

/**
 * Three questions two days, a week and a month after a training.
 *
 * They exist so that something is remembered, so everything about them is
 * light: no signing in, nothing on the page but the questions, and one click
 * to be rid of them. What comes out never touches the certificate.
 *
 * The link opens once. What it opens is a session of one hour in that one
 * browser, so a message forwarded to somebody else opens nothing.
 */
export const FOLLOW_UP_QUESTIONS = 3;
export const FOLLOW_UP_DAYS = [2, 7, 30];
export const FOLLOW_UP_COOKIE = 'konfirs-ponavljanje';
/** How long the link in the message works. */
const LINK_DAYS = 14;
export const SESSION_SECONDS = 60 * 60;
/** Later than this it is no longer the day it was meant for. */
const LATE_DAYS = 5;

type Row = Record<string, unknown> & { id: number };

const secret = (): string => randomBytes(24).toString('base64url');
export const hashOf = (token: string): string => createHash('sha256').update(token).digest('hex');

/**
 * What the "no more of these" link carries. It is not the token of the
 * questions: that one is used up when they are opened, and somebody who has
 * had enough may click in a message from last month.
 */
export const stopToken = (enrolmentId: number): string =>
  `${String(enrolmentId)}.${createHmac('sha256', process.env.PAYLOAD_SECRET ?? '')
    .update(`ponavljanje:${String(enrolmentId)}`)
    .digest('base64url')}`;

/** The enrolment a link names, if we wrote the link. */
export function enrolmentToStop(token: string): number | null {
  const id = Number(token.split('.')[0]);
  return Number.isSafeInteger(id) && id > 0 && tokensMatch(token, stopToken(id)) ? id : null;
}

export function daysOf(course: Record<string, unknown>): number[] {
  if (!Array.isArray(course.followUpDays)) return FOLLOW_UP_DAYS;
  return [
    ...new Set(
      (course.followUpDays as { day?: unknown }[])
        .map((one) => Number(one.day))
        .filter((day) => Number.isInteger(day) && day > 0),
    ),
  ].sort((a, b) => a - b);
}

/** Written down when a training is finished, once. */
export async function planFollowUps(options: {
  payload: BasePayload;
  enrolmentId: number;
  userId: number;
  course: Record<string, unknown>;
  req?: PayloadRequest;
}): Promise<void> {
  const { payload, req, course } = options;
  const courseId = relationId(course);
  const days = daysOf(course);
  if (!courseId || !days.length) return;
  const asked = await payload.count({
    collection: 'questions',
    where: {
      and: [
        { course: { equals: courseId } },
        { use: { equals: 'followUp' } },
        { _status: { equals: 'published' } },
      ],
    },
    overrideAccess: true,
    req,
  });
  if (!asked.totalDocs) return;
  const there = await payload.count({
    collection: 'followUps',
    where: { enrolment: { equals: options.enrolmentId } },
    overrideAccess: true,
    req,
  });
  if (there.totalDocs) return;
  for (const day of days) {
    await payload.create({
      collection: 'followUps',
      data: {
        enrolment: options.enrolmentId,
        course: courseId,
        user: options.userId,
        day,
        dueOn: dayStart(addDays(today(), day)).toISOString(),
      },
      overrideAccess: true,
      req,
    });
  }
}

/** The morning's messages. Called every hour; it sends from eight o'clock. */
export async function sendFollowUps(
  payload: BasePayload,
  now: Date = new Date(),
): Promise<{ sent: number; skipped: number }> {
  if (clockTime(now) < '08:00') return { sent: 0, skipped: 0 };
  const day = today(now);
  const due = await payload.find({
    collection: 'followUps',
    where: {
      and: [
        { sentAt: { exists: false } },
        { skipped: { exists: false } },
        { dueOn: { less_than_equal: dayStart(addDays(day, 1)).toISOString() } },
      ],
    },
    sort: 'dueOn',
    limit: 200,
    depth: 1,
    overrideAccess: true,
  });

  let sent = 0;
  let skipped = 0;
  for (const row of due.docs) {
    const dueOn = calendarDay(row.dueOn);
    if (!dueOn || dueOn > day) continue;
    const enrolment = row.enrolment as unknown as Record<string, unknown> | null;
    const user = row.user as { email?: string } | null;
    const course = row.course as { title?: string; _status?: string } | null;
    const why =
      enrolment?.status !== 'completed'
        ? 'Obuka više nije završena.'
        : enrolment.followUpsOff === true
          ? 'Polaznik ih je isključio.'
          : !user?.email
            ? 'Nalog više ne postoji.'
            : addDays(dueOn, LATE_DAYS) < day
              ? 'Prošao je dan za koji je pisano.'
              : null;
    if (why || !user?.email) {
      await payload.update({
        collection: 'followUps',
        id: row.id,
        data: { skipped: why },
        overrideAccess: true,
      });
      skipped += 1;
      continue;
    }

    const token = secret();
    // Written before it is sent: the link has to work the moment it arrives.
    await payload.update({
      collection: 'followUps',
      id: row.id,
      data: {
        token: hashOf(token),
        expiresAt: new Date(now.getTime() + LINK_DAYS * 86_400_000).toISOString(),
      },
      overrideAccess: true,
    });
    const address = `${siteOrigin('akademija')}/ponavljanje/${token}`;
    const stop = `${siteOrigin('akademija')}/api/akademija/ponavljanje/kraj?t=${stopToken(Number(enrolment?.id))}`;
    const message = followUpEmail({
      title: String(course?.title ?? ''),
      url: address,
      stopUrl: stop,
      days: LINK_DAYS,
    });
    const result = await deliver({
      to: user.email,
      ...message,
      tag: 'follow-up',
      headers: {
        'List-Unsubscribe': `<${stop}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    });
    if (!result.delivered) continue;
    await payload.update({
      collection: 'followUps',
      id: row.id,
      data: { sentAt: now.toISOString() },
      overrideAccess: true,
    });
    sent += 1;
  }
  return { sent, skipped };
}

async function byToken(payload: BasePayload, token: string, now: number): Promise<Row | null> {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  const found = await payload.find({
    collection: 'followUps',
    where: { token: { equals: hashOf(token) } },
    limit: 1,
    depth: 0,
    showHiddenFields: true,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as Row | undefined;
  if (!row || Date.parse(String(row.expiresAt ?? '')) < now) return null;
  return row;
}

/** Whether a link from a message still opens. Looking does not use it up. */
export async function linkIsGood(payload: BasePayload, token: string): Promise<boolean> {
  const row = await byToken(payload, token, Date.now());
  return row !== null && !row.openedAt;
}

/** Use the link: it stops working, and this browser gets an hour. */
export async function openFollowUp(payload: BasePayload, token: string): Promise<string | null> {
  const now = Date.now();
  const row = await byToken(payload, token, now);
  if (!row || row.openedAt) return null;
  const courseId = relationId(row.course);
  const userId = relationId(row.user);
  const enrolmentId = relationId(row.enrolment);
  if (!courseId || !userId || !enrolmentId) return null;
  const pool = await fromBank(payload, {
    use: 'followUp',
    course: courseId,
    locale: DEFAULT_LOCALE,
  });
  if (!pool.length) return null;

  const attempt = await openAttempt({
    use: 'followUp',
    userId,
    courseId,
    enrolmentId,
    pool,
    count: FOLLOW_UP_QUESTIONS,
    seed: seedFrom(`followUp:${String(row.id)}`),
    passMark: DEFAULT_PASS_MARK,
    now,
    site: 'akademija',
  });
  const session = secret();
  await payload.update({
    collection: 'followUps',
    id: row.id,
    data: {
      openedAt: new Date(now).toISOString(),
      token: hashOf(session),
      expiresAt: new Date(now + SESSION_SECONDS * 1000).toISOString(),
      attempt: Number(attempt.id),
    },
    overrideAccess: true,
  });
  return session;
}

export interface OpenFollowUp {
  row: Row;
  attempt: AttemptRow;
  /** The last of them also asks whether any of it was used at work. */
  last: boolean;
}

/** What the browser that opened the link may see and answer. */
export async function followUpOf(
  payload: BasePayload,
  session: string | undefined,
): Promise<OpenFollowUp | null> {
  if (!session) return null;
  const row = await byToken(payload, session, Date.now());
  if (!row?.openedAt) return null;
  const attemptId = relationId(row.attempt);
  if (!attemptId) return null;
  const attempt = (await payload
    .findByID({ collection: 'testAttempts', id: attemptId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as AttemptRow | null;
  if (!attempt) return null;
  const later = await payload.count({
    collection: 'followUps',
    where: {
      and: [
        { enrolment: { equals: relationId(row.enrolment) } },
        { day: { greater_than: Number(row.day) } },
      ],
    },
    overrideAccess: true,
  });
  return { row, attempt, last: later.totalDocs === 0 };
}

/** No more of these, for this training, from a message or from the page. */
export async function stopFollowUps(payload: BasePayload, token: string): Promise<boolean> {
  const named = enrolmentToStop(token);
  const found =
    named === null && /^[\w-]{20,64}$/.test(token)
      ? await payload.find({
          collection: 'followUps',
          where: { token: { equals: hashOf(token) } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
      : null;
  const enrolment = named ?? relationId(found?.docs[0]?.enrolment);
  if (!enrolment) return false;
  await payload.update({
    collection: 'enrolments',
    id: enrolment,
    data: { followUpsOff: true },
    overrideAccess: true,
  });
  return true;
}

/**
 * A correction because the law changed, told to everybody who has read the
 * training: those still in it and those who finished it.
 */
export async function tellCorrections(payload: BasePayload): Promise<number> {
  const found = await payload.find({
    collection: 'lessons',
    where: {
      and: [{ tellLearnersFrom: { exists: true } }, { _status: { equals: 'published' } }],
    },
    limit: 100,
    depth: 1,
    overrideAccess: true,
  });
  let told = 0;
  for (const lesson of found.docs) {
    const since = lesson.tellLearnersFrom;
    const course = lesson.course as { id?: number; title?: string; slug?: string } | null;
    if (!since || !course?.id) continue;
    const people = await payload.find({
      collection: 'enrolments',
      where: {
        and: [
          { course: { equals: course.id } },
          { status: { not_equals: 'cancelled' } },
          { or: [{ contentAsOf: { less_than: since } }, { contentAsOf: { exists: false } }] },
        ],
      },
      pagination: false,
      depth: 1,
      overrideAccess: true,
    });
    const message = correctionEmail({
      title: course.title ?? '',
      lesson: lesson.title,
      url: `${siteOrigin('akademija')}/kursevi/${course.slug ?? ''}/${lesson.slug}`,
    });
    // Cleared first, past the hooks: told twice is worse than told late, and
    // an undelivered message has its own row in "Za uraditi".
    await payload.db.updateOne({
      collection: 'lessons',
      id: lesson.id,
      data: { tellLearnersFrom: null },
    });
    for (const one of people.docs) {
      const email = (one.user as { email?: string } | null)?.email;
      if (!email) continue;
      await deliver({ to: email, ...message, tag: 'course-correction' });
      told += 1;
    }
  }
  return told;
}
