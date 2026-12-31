import { randomBytes } from 'node:crypto';
import type { BasePayload, PayloadRequest } from 'payload';
import { payloadClient } from '@/lib/payload/client';
import { coursesOfOrder } from '@/lib/commerce/bought';
import { gateOfOrder } from '@/lib/commerce/withdrawal/purchase';
import { refId } from '@/lib/payload/ids';
import { calendarDay } from '@/lib/time/day';
import { cohortHasRoom } from './seats';
import { completionState, enrolmentFor, programme, verdictOf } from './data';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { forLearner, requiredLessons } from './edition';
import { planFollowUps } from './follow-up';
import { isOffered } from './samples';
import { siteOrigin } from '@/lib/site';
import { documentKindOf, type EnrolmentSource } from './model';

/**
 * Enrolling, and everything that follows from it.
 *
 * These are plain server functions rather than form actions, because four
 * different callers need them: the form on the training page, the order that
 * was marked paid, the seat somebody accepted, and the admin button that adds
 * a learner by hand. A form action would make three of those four awkward.
 */

export interface EnrolResult {
  ok: boolean;
  /** A key the page turns into a sentence. */
  reason?: 'full' | 'exists' | 'closed' | 'not-paid';
  enrolmentId?: string | number;
}

/** How many people are enrolled in a training, for the seat limit. */
export async function enrolledCount(
  payload: BasePayload,
  courseId: string | number,
  req?: PayloadRequest,
): Promise<number> {
  const found = await payload.count({
    collection: 'enrolments',
    where: { and: [{ course: { equals: courseId } }, { status: { not_equals: 'cancelled' } }] },
    overrideAccess: true,
    req,
  });
  return found.totalDocs;
}

/**
 * Whether the last place in a group is gone, so nothing more is sold.
 *
 * A place that was paid for and not taken up yet counts too: it belongs to
 * whoever bought it.
 */
export async function groupIsFull(
  payload: BasePayload,
  course: Record<string, unknown>,
): Promise<boolean> {
  if (course.format !== 'cohort' || typeof course.seatLimit !== 'number') return false;
  const id = refId(course);
  const waiting = await payload.count({
    collection: 'courseSeats',
    where: { and: [{ course: { equals: id } }, { status: { in: ['free', 'invited'] } }] },
    overrideAccess: true,
  });
  return !cohortHasRoom(course.seatLimit, (await enrolledCount(payload, id)) + waiting.totalDocs);
}

/**
 * Put one person in one training.
 *
 * It is idempotent: a second call for the same pair returns the enrolment
 * that already exists rather than making a second one, which matters because
 * a learner can click "Prijavite se" twice and because a seat can be accepted
 * from an e-mail link that was opened twice.
 */
export async function enrol(options: {
  userId: string | number;
  courseId: string | number;
  source: EnrolmentSource;
  orderId?: string | number | null;
  seatId?: string | number | null;
  /**
   * The request of the operation this is running inside, when there is one.
   * Every read and write below joins its transaction then. Without it, a call
   * from a collection hook waits on a row its own caller has locked, which is
   * a deadlock rather than a slow query.
   */
  req?: PayloadRequest;
}): Promise<EnrolResult> {
  const req = options.req;
  const payload = req?.payload ?? (await payloadClient());

  const existing = await enrolmentFor(options.userId, options.courseId, req, {
    cancelledToo: true,
  });
  if (existing) {
    if (existing.status === 'cancelled') {
      await payload.update({
        collection: 'enrolments',
        id: existing.id,
        // Whoever comes back through another order comes back under that one.
        data: {
          status: 'active',
          ...(options.orderId ? { order: options.orderId, source: options.source } : {}),
          ...(options.seatId ? { seat: options.seatId } : {}),
        } as never,
        overrideAccess: true,
        req,
      });
    }
    return { ok: true, reason: 'exists', enrolmentId: existing.id };
  }

  const course = (await payload.findByID({
    collection: 'courses',
    id: options.courseId,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as Record<string, unknown>;

  // A sample is walked through on a test machine and by staff, by hand.
  if (!isOffered(course) && options.source !== 'manual') return { ok: false, reason: 'closed' };

  if (course.format === 'cohort') {
    const taken = await enrolledCount(payload, options.courseId, req);
    const limit = typeof course.seatLimit === 'number' ? course.seatLimit : null;
    if (!cohortHasRoom(limit, taken)) return { ok: false, reason: 'full' };
  }

  const created = await payload.create({
    collection: 'enrolments',
    data: {
      user: options.userId,
      course: options.courseId,
      source: options.source,
      order: options.orderId ?? null,
      seat: options.seatId ?? null,
      status: 'active',
      enrolledAt: new Date().toISOString(),
      contentAsOf: new Date().toISOString(),
      progress: 0,
    } as never,
    overrideAccess: true,
    req,
  });

  return { ok: true, enrolmentId: (created as { id: string | number }).id };
}

/**
 * Recount an enrolment's progress and, if it is finished, say so.
 *
 * Called after a lesson is marked done, after a test is graded and after
 * attendance is saved. It returns whether the training has just been
 * finished, so the caller can issue the document without counting twice.
 */
export async function recount(
  enrolmentId: string | number,
  options?: { req?: PayloadRequest },
): Promise<{
  percent: number;
  finished: boolean;
  justFinished: boolean;
}> {
  const req = options?.req;
  const payload = req?.payload ?? (await payloadClient());
  const enrolment = (await payload.findByID({
    collection: 'enrolments',
    id: enrolmentId,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as Record<string, unknown>;

  // Closed because the buyer withdrew or the seat was taken back. Counting
  // lessons again must not open it.
  if (enrolment.status === 'cancelled') {
    return { percent: Number(enrolment.progress ?? 0), finished: false, justFinished: false };
  }

  const courseId = refId(enrolment.course);
  const userId = refId(enrolment.user);
  const course = (await payload.findByID({
    collection: 'courses',
    id: courseId,
    depth: 0,
    locale: DEFAULT_LOCALE,
    overrideAccess: true,
    req,
  })) as unknown as Record<string, unknown>;

  const plan = forLearner(await programme(courseId, DEFAULT_LOCALE), enrolment);
  const state = await completionState({
    enrolmentId,
    courseId,
    userId,
    testId: course.finalTest ? refId(course.finalTest) : null,
    lessons: requiredLessons(plan),
    req,
  });
  const verdict = verdictOf(course, state);

  const wasFinished = enrolment.status === 'completed';
  const justFinished = verdict.finished && !wasFinished;

  await payload.update({
    collection: 'enrolments',
    id: enrolmentId,
    data: {
      progress: verdict.percent,
      status: verdict.finished ? 'completed' : 'active',
      completedAt: verdict.finished
        ? ((enrolment.completedAt as string | null) ?? new Date().toISOString())
        : null,
    } as never,
    overrideAccess: true,
    req,
  });

  // Finishing is what issues the document. It happens here, in the one place
  // that knows a learner has just crossed the line, rather than in each of
  // the three things that can push them over it.
  //
  // And not only on the crossing: if the drawing engine was down at that
  // moment, `issueOnFinish` swallowed the failure, because a learner who
  // finished a course has finished it whatever a service is doing. Without
  // this second condition that certificate was then lost for good, and the
  // only way to get one was to un-finish the training. Issuing is
  // idempotent, so a finished training with no document tries again the
  // next time anything recomputes its progress.
  if (justFinished) {
    await planFollowUps({ payload, enrolmentId: Number(enrolmentId), userId, course, req }).catch(
      (error: unknown) => {
        payload.logger.error({ err: error, msg: 'Follow-up questions were not planned' });
      },
    );
  }
  if (verdict.finished && (justFinished || !(await hasDocument(enrolmentId)))) {
    await issueOnFinish(enrolmentId, course);
  }

  return { percent: verdict.percent, finished: verdict.finished, justFinished };
}

/** Does this enrolment already have a document that did not fail? */
async function hasDocument(enrolmentId: string | number): Promise<boolean> {
  const payload = await payloadClient();
  const found = await payload
    .count({
      collection: 'certificates',
      where: {
        and: [{ enrolment: { equals: enrolmentId } }, { status: { not_equals: 'failed' } }],
      },
      overrideAccess: true,
    })
    .catch(() => null);
  return (found?.totalDocs ?? 0) > 0;
}

/**
 * Draw the document a finished training promised, and say so by e-mail.
 *
 * A document that still needs Veljko's signature is not announced: it is in
 * the queue, and telling somebody their certificate is ready when it is not
 * yet signed is a promise we would then have to take back. Nothing here is
 * allowed to throw: a learner who finished a course has finished it, whatever
 * the document engine or the mail server is doing.
 */
async function issueOnFinish(
  enrolmentId: string | number,
  course: Record<string, unknown>,
): Promise<void> {
  if (documentKindOf(course.documentKind) === 'none') return;

  try {
    const { issueDocuments } = await import('./documents/issue');
    const issued = await issueDocuments({ enrolmentId: Number(enrolmentId) });
    for (const one of issued) {
      // A document that waits for the signature is announced when it is
      // signed, not when it is drawn: until then the learner has nothing to
      // download.
      if (!one.ok || one.alreadyThere || one.needsSignature) continue;
      await announceDocument(enrolmentId, one.number, 'sertifikat');
    }
  } catch (error) {
    console.error('A document could not be issued', { enrolmentId, error });
  }
}

async function announceDocument(
  enrolmentId: string | number,
  number: string,
  kind: 'potvrda' | 'sertifikat',
): Promise<void> {
  const payload = await payloadClient();
  const enrolment = (await payload.findByID({
    collection: 'enrolments',
    id: enrolmentId,
    depth: 1,
    overrideAccess: true,
  })) as unknown as Record<string, unknown>;

  const user = enrolment.user as { email?: string; name?: string } | null;
  const course = enrolment.course as { title?: string } | null;
  if (!user?.email) return;

  const { deliver } = await import('@/lib/email/transport');
  const { certificateEmail } = await import('@/lib/email/templates');
  const message = certificateEmail({
    kind,
    title: String(course?.title ?? ''),
    number,
    url: `${siteOrigin('akademija')}/nalog/obuke`,
    verifyUrl: `${siteOrigin('akademija')}/provera/${number}`.replace(/^https?:\/\//, ''),
  });
  await deliver({
    to: user.email,
    subject: message.subject,
    html: message.html,
    text: message.text,
  }).catch((error) => console.error('The document e-mail did not go out', error));
}

/** A seat's invitation token. Long enough that it cannot be guessed. */
export function seatToken(): string {
  return randomBytes(24).toString('base64url');
}

/**
 * Make the seats a paid order bought.
 *
 * It runs once per order, guarded by `seatsCreated`, because marking an order
 * paid twice in the admin must not double a company's places. The buyer's own
 * seat is taken straight away: whoever paid is in the training.
 *
 * `order` is passed in when the caller already has the row: from the order's
 * own afterChange hook, reading it again would read the state before the
 * change, because the hook runs inside a transaction that has not been
 * committed yet. That is not a detail: without it, ticking "paid" in the
 * admin made no seats at all.
 */
export async function createSeats(
  orderId: string | number,
  options?: { order?: Record<string, unknown>; req?: PayloadRequest },
): Promise<{ created: number }> {
  const req = options?.req;
  const payload = req?.payload ?? (await payloadClient());
  const order =
    options?.order ??
    ((await payload.findByID({
      collection: 'orders',
      id: orderId,
      depth: 0,
      overrideAccess: true,
      req,
    })) as unknown as Record<string, unknown>);

  if (order.seatsCreated === true || order.status !== 'paid') return { created: 0 };
  // A private buyer gets in once the contract has gone, and not before the
  // term is over unless they asked to. `openPurchases` comes back for it.
  if (gateOfOrder(order).state !== 'open') return { created: 0 };
  const courses = coursesOfOrder(order);
  if (!courses.length) return { created: 0 };

  const buyerId = refId(order.user);
  const seats = Math.max(1, Number(order.seats ?? 1));
  const first = new Map<number, string | number>();

  for (const course of courses) {
    for (let index = 0; index < seats; index += 1) {
      const seat = (await payload.create({
        collection: 'courseSeats',
        data: { course, order: orderId, buyer: buyerId, status: 'free' } as never,
        overrideAccess: true,
        req,
      })) as unknown as { id: string | number };
      if (!first.has(course)) first.set(course, seat.id);
    }
  }

  await payload.update({
    collection: 'orders',
    id: orderId,
    data: { seatsCreated: true } as never,
    overrideAccess: true,
    req,
  });

  // The buyer takes the first seat. Somebody who bought one place for
  // themselves should not have to invite themselves to it.
  const buyer = (await payload.findByID({
    collection: 'users',
    id: buyerId,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as { email?: string };
  for (const [courseId, seatId] of first) {
    const enrolled = await enrol({
      userId: buyerId,
      courseId,
      source: 'seat',
      orderId,
      seatId,
      req,
    });
    if (!enrolled.ok) continue;
    await payload.update({
      collection: 'courseSeats',
      id: seatId,
      data: {
        status: 'accepted',
        user: buyerId,
        email: buyer.email ?? null,
        acceptedAt: new Date().toISOString(),
        token: null,
      } as never,
      overrideAccess: true,
      req,
    });
  }

  return { created: seats * courses.length };
}

/** The day a document is dated: the day it is issued, in Serbia. */
export function issueDay(): string {
  return calendarDay(new Date());
}
