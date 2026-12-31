'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { deliver, officeAddress } from '@/lib/email/transport';
import { enrolmentEmail, seatInviteEmail } from '@/lib/email/templates';
import { track } from '@/lib/events/track';
import { formatDate } from '@/lib/i18n/format';
import { isOpen } from '@/lib/legal/gates';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { requestContext } from '@/lib/request-context';
import { siteOrigin } from '@/lib/site';
import { calendarDay } from '@/lib/time/day';
import { enrol, seatToken } from './enrol';
import { freeSets, parseInvitations } from './seats';
import { enrolmentFor } from './data';
import { boughtOf, coursesOfOrder } from '@/lib/commerce/bought';
import { placeOrder } from '@/lib/commerce/place';
import { quote } from '@/lib/prices/model';
import { asking } from '@/lib/prices/store';
import { trainingOpenFor } from './open';
import { sellableBySlug, trainingBySlugForWrite } from './sellable';
import { countSeats } from './seats';
import type { AcademyState } from './state';

/**
 * Everything a learner or a buyer can do from a page.
 *
 * Three rules hold throughout. Nothing here trusts a price or a seat count
 * from the form: both are read back from the training and from the seat rows.
 * Nothing grants access without an enrolment row, so there is one place to
 * look when somebody says they cannot open a lesson. And nothing e-mails
 * before the database is written, so a mail server that is down leaves a
 * learner enrolled rather than half-enrolled.
 */

const slugSchema = z.object({ slug: z.string().min(1).max(200) });

const orderSchema = z
  .object({
    slug: z.string().min(1).max(200),
    method: z.enum(['transfer', 'card']).default('transfer'),
    seats: z.coerce.number().int().min(1).max(500).default(1),
    buyerKind: z.enum(['company', 'person']).default('company'),
    // Unticked, a box sends nothing at all.
    consent: z.literal('on').optional(),
    buyerName: z.string().min(2).max(200),
    buyerAddress: z.string().max(200).optional().or(z.literal('')),
    buyerCity: z.string().max(120).optional().or(z.literal('')),
    buyerPib: z
      .string()
      .regex(/^\d{9}$/, 'PIB ima devet cifara.')
      .optional()
      .or(z.literal('')),
    buyerMb: z
      .string()
      .regex(/^\d{8}$/, 'Matični broj ima osam cifara.')
      .optional()
      .or(z.literal('')),
  })
  // Without a PIB the buyer is a private person, with everything the law
  // gives one. So a company is asked for it.
  .refine((order) => order.buyerKind === 'person' || Boolean(order.buyerPib), {
    path: ['buyerPib'],
    message: 'Upišite PIB firme. Ako kupujete kao fizičko lice, izaberite to na vrhu.',
  });

function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form');
    errors[field] ??= issue.message;
  }
  return errors;
}

/**
 * Enrol in a free training.
 *
 * One click when signed in, and nothing else: no form, no address, no price.
 * A paid training is refused here even if the form says otherwise, because
 * the price is read from the training and not from the page.
 */
export async function enrolInTraining(
  _prev: AcademyState,
  formData: FormData,
): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = slugSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };

  const course = await trainingBySlugForWrite(parsed.data.slug);
  if (!course) return { status: 'error', message: 'trainingGone' };
  const free = course.pricing === 'free';
  if (!free && !trainingOpenFor(viewer, course.id as number)) {
    return { status: 'error', message: 'trainingIsPaid' };
  }

  const result = await enrol({
    userId: viewer.id,
    courseId: course.id as number,
    source: free ? 'free' : 'subscription',
  });
  if (!result.ok) {
    return { status: 'error', message: result.reason === 'full' ? 'cohortFull' : 'enrolFailed' };
  }

  const { site, locale } = await requestContext();
  const url = `${siteOrigin('akademija')}/kursevi/${parsed.data.slug}`;
  const startsOn = typeof course.startsOn === 'string' ? calendarDay(course.startsOn) : null;
  const message = enrolmentEmail({
    title: String(course.title ?? ''),
    url,
    startsOn: startsOn ? formatDate(`${startsOn}T00:00:00.000Z`, locale) : null,
  });
  await deliver({
    to: viewer.email,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });

  await track({
    kind: 'course_enrolled',
    site,
    path: `/kursevi/${parsed.data.slug}`,
    meta: { course: parsed.data.slug, source: free ? 'free' : 'subscription' },
    user: viewer,
  });

  revalidatePath('/nalog/obuke');
  return { status: 'success', message: 'enrolled', next: `/kursevi/${parsed.data.slug}` };
}

/**
 * Buy a training: an order with a pro forma number, and nothing granted yet.
 *
 * The seats are created when Veljko marks the order paid, not here, because a
 * seat that exists before the money arrives is a place somebody can hand out
 * for free.
 */
export async function orderTraining(
  _prev: AcademyState,
  formData: FormData,
): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = orderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: 'error', errors: fieldErrors(parsed.error), message: 'checkTheForm' };
  }

  const found = await sellableBySlug(parsed.data.slug);
  if (!found) return { status: 'error', message: 'trainingGone' };
  if (parsed.data.buyerKind === 'person' && !(await isOpen(await payloadClient(), 'privateSale'))) {
    return { status: 'error', message: 'personClosed' };
  }
  const price = quote(found.rows, parsed.data.seats, asking({ client: viewer.client }));
  if (price.total === null) return { status: 'error', message: 'trainingNotPriced' };

  const placed = await placeOrder({
    viewer,
    what: found.what,
    quantity: parsed.data.seats,
    quote: { ...price, total: price.total },
    card: parsed.data.method === 'card',
    consent: parsed.data.consent === 'on',
    buyer: {
      name: parsed.data.buyerName,
      address: parsed.data.buyerAddress || '',
      city: parsed.data.buyerCity || '',
      ...(parsed.data.buyerKind === 'person'
        ? { pib: '', mb: '' }
        : { pib: parsed.data.buyerPib || '', mb: parsed.data.buyerMb || '' }),
    },
  });
  if (placed.already) {
    return { status: 'success', number: placed.number, message: 'orderAlreadyOpen' };
  }

  const { site } = await requestContext();
  await track({
    kind: 'order_placed',
    site,
    path: `/kursevi/${parsed.data.slug}`,
    meta: { course: parsed.data.slug, seats: parsed.data.seats, amount: placed.amount },
    user: viewer,
  });

  revalidatePath('/nalog/obuke');
  return {
    status: 'success',
    number: placed.number,
    message: 'orderPlaced',
    opensOn: placed.opensOn,
  };
}

/**
 * Offer every free seat at once, from a pasted list of addresses.
 *
 * One click for eight people, because the one-at-a-time form is the part of
 * handing out seats that makes somebody put it off until next week. What
 * comes back names every address that was invited, every one written twice,
 * every one that is not an address and every one past the last free seat:
 * nothing goes missing quietly.
 */
export async function inviteToSeats(
  _prev: AcademyState,
  formData: FormData,
): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = z
    .object({ order: z.coerce.number().int().positive(), emails: z.string().min(1).max(10_000) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: 'error', errors: fieldErrors(parsed.error), message: 'checkTheForm' };
  }

  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: parsed.data.order, depth: 1, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;

  if (!order || refId(order.user) !== viewer.id)
    return { status: 'error', message: 'notYourOrder' };
  if (order.status !== 'paid') return { status: 'error', message: 'orderNotPaid' };

  const seats = await payload.find({
    collection: 'courseSeats',
    where: { order: { equals: parsed.data.order } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  const rows = seats.docs as unknown as Record<string, unknown>[];
  // A person is given a place in every training the order is for, so a free
  // set is one free place in each of them.
  const sets = freeSets(rows, coursesOfOrder(order));
  const taken = rows
    .filter((row) => row.status !== 'revoked' && typeof row.email === 'string')
    .map((row) => String(row.email));

  const plan = parseInvitations(parsed.data.emails, { freeSeats: sets.length, taken });
  if (!plan.invite.length) {
    return {
      status: 'error',
      message: sets.length ? 'noAddressesToInvite' : 'noFreeSeat',
    };
  }

  const { title } = await boughtOf(payload, order);
  const buyer = String(
    (order.buyer as { name?: string } | null)?.name ?? viewer.name ?? 'Vaša firma',
  );

  for (const [index, email] of plan.invite.entries()) {
    const set = sets[index];
    if (!set) break;
    const token = seatToken();
    for (const seat of set) {
      await payload.update({
        collection: 'courseSeats',
        id: seat.id as number,
        data: { email, status: 'invited', token, invitedAt: new Date().toISOString() } as never,
        overrideAccess: true,
      });
    }

    const message = seatInviteEmail({
      title,
      buyer,
      url: `${siteOrigin('akademija')}/mesto/${token}`,
    });
    await deliver({ to: email, subject: message.subject, html: message.html, text: message.text });
  }

  revalidatePath(`/nalog/obuke/mesta/${String(parsed.data.order)}`);
  return {
    status: 'success',
    message: 'seatsInvited',
    // What happened to every address, so the page can say it in full.
    data: {
      invited: plan.invite,
      duplicates: plan.duplicates,
      invalid: plan.invalid,
      overflow: plan.overflow,
    },
  };
}

/** Take a seat back, so it can be offered to somebody else. */
export async function revokeSeat(_prev: AcademyState, formData: FormData): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = z
    .object({ seat: z.coerce.number().int().positive() })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };

  const payload = await payloadClient();
  const seat = (await payload
    .findByID({ collection: 'courseSeats', id: parsed.data.seat, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!seat || refId(seat.buyer) !== viewer.id) return { status: 'error', message: 'notYourOrder' };

  // A seat somebody is already learning in is not withdrawn: they keep what
  // they started. Only an invitation that was never taken up comes back.
  if (seat.status === 'accepted') return { status: 'error', message: 'seatInUse' };

  // One invitation can hold a place in several trainings. All come back.
  await payload.update({
    collection: 'courseSeats',
    where: {
      and: [
        { order: { equals: refId(seat.order) } },
        { status: { equals: 'invited' } },
        seat.token ? { token: { equals: seat.token } } : { id: { equals: parsed.data.seat } },
      ],
    },
    data: { status: 'free', email: null, token: null, invitedAt: null } as never,
    overrideAccess: true,
  });

  revalidatePath(`/nalog/obuke/mesta/${String(refId(seat.order))}`);
  return { status: 'success', message: 'seatFreed' };
}

/** Accept a seat from the link in the invitation. */
export async function acceptSeat(_prev: AcademyState, formData: FormData): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = z
    .object({ token: z.string().min(10).max(200) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'seatGone' };

  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'courseSeats',
    where: { and: [{ token: { equals: parsed.data.token } }, { status: { equals: 'invited' } }] },
    limit: 50,
    depth: 1,
    overrideAccess: true,
  });
  const seats = found.docs as unknown as Record<string, unknown>[];
  if (!seats.length) return { status: 'error', message: 'seatGone' };

  const { site } = await requestContext();
  const slugs: string[] = [];
  for (const seat of seats) {
    const result = await enrol({
      userId: viewer.id,
      courseId: refId(seat.course),
      source: 'seat',
      orderId: refId(seat.order),
      seatId: seat.id as number,
    });
    if (!result.ok) {
      return { status: 'error', message: result.reason === 'full' ? 'cohortFull' : 'enrolFailed' };
    }
    await payload.update({
      collection: 'courseSeats',
      id: seat.id as number,
      data: {
        status: 'accepted',
        user: viewer.id,
        acceptedAt: new Date().toISOString(),
        token: null,
      } as never,
      overrideAccess: true,
    });
    const slug = String((seat.course as { slug?: unknown } | null)?.slug ?? '');
    slugs.push(slug);
    await track({
      kind: 'course_enrolled',
      site,
      path: `/kursevi/${slug}`,
      meta: { course: slug, source: 'seat' },
      user: viewer,
    });
  }

  revalidatePath('/nalog/obuke');
  return {
    status: 'success',
    message: 'seatTaken',
    next: slugs.length === 1 ? `/kursevi/${String(slugs[0])}` : '/nalog/obuke',
  };
}

/** The seat figures of one order, for the manager page. */
export async function seatSummary(orderId: number) {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'courseSeats',
    where: { order: { equals: orderId } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  return countSeats(
    (found.docs as unknown as Record<string, unknown>[]).map((row) => ({
      status: row.status as never,
    })),
  );
}

/**
 * A question about a lesson.
 *
 * It goes to the admin as a row, not as an e-mail, so that the answer has
 * somewhere to live: once Veljko answers and ticks "published", the question
 * and its answer appear under the lesson for everybody who comes after.
 */
export async function askAboutLesson(
  _prev: AcademyState,
  formData: FormData,
): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = z
    .object({
      lesson: z.coerce.number().int().positive(),
      question: z.string().trim().min(5).max(4000),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: 'error', errors: fieldErrors(parsed.error), message: 'checkTheForm' };
  }

  const payload = await payloadClient();
  const lesson = (await payload
    .findByID({ collection: 'lessons', id: parsed.data.lesson, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!lesson) return { status: 'error', message: 'trainingGone' };

  const courseId = refId(lesson.course);
  const enrolment = await enrolmentFor(viewer.id, courseId);
  if (!enrolment) return { status: 'error', message: 'enrolledOnly' };

  await payload.create({
    collection: 'lessonQuestions',
    data: {
      lesson: parsed.data.lesson,
      course: courseId,
      user: viewer.id,
      question: parsed.data.question,
      askedAt: new Date().toISOString(),
    } as never,
    overrideAccess: true,
  });

  const { site } = await requestContext();
  await deliver({
    to: officeAddress(),
    subject: `Pitanje uz lekciju: ${String(lesson.title ?? '')}`,
    html: `<p>${String(lesson.title ?? '')}</p><p>${parsed.data.question}</p>`,
    text: `${String(lesson.title ?? '')}\n\n${parsed.data.question}`,
  });

  await track({
    kind: 'form_submitted',
    site,
    meta: { form: 'lesson-question', lesson: parsed.data.lesson },
    user: viewer,
  });

  return { status: 'success', message: 'askSent' };
}

/**
 * "Zatražite potvrdu": the learner asks for a Potvrda o završenoj obuci.
 *
 * The Sertifikat is issued by finishing the training. A Potvrda is the plain
 * business document a bank or an employer sometimes asks for, so it is made
 * when somebody needs one rather than for everybody who might. It is drawn at
 * once and joins the signing queue; the learner is told that it is coming.
 */
export async function requestPotvrda(
  _prev: AcademyState,
  formData: FormData,
): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const enrolmentId = String(formData.get('enrolment') ?? '').trim();
  if (!enrolmentId) return { status: 'error', message: 'trainingGone' };

  const payload = await payloadClient();
  const enrolment = (await payload
    .findByID({ collection: 'enrolments', id: enrolmentId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;

  // Only the person the enrolment belongs to may ask for their own document.
  if (!enrolment || String(refId(enrolment.user) ?? '') !== String(viewer.id)) {
    return { status: 'error', message: 'trainingGone' };
  }
  if (enrolment.status !== 'completed') return { status: 'error', message: 'notFinishedYet' };

  const { issuePotvrda } = await import('./documents/issue-potvrda');
  const issued = await issuePotvrda({ enrolmentId, requestedBy: viewer.id });

  revalidatePath('/nalog/obuke');

  if (!issued.ok) {
    return {
      status: 'error',
      message: issued.reason === 'not-finished' ? 'notFinishedYet' : 'potvrdaNotDrawn',
    };
  }
  return {
    status: 'success',
    number: issued.number,
    message: issued.alreadyThere ? 'potvrdaAlreadyAsked' : 'potvrdaAsked',
  };
}
