'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { requestContext } from '@/lib/request-context';
import { enrolmentFor } from './data';
import { saveAnswers, submitAttempt } from './exam/attempt';
import { FOLLOW_UP_COOKIE, followUpOf, openFollowUp, SESSION_SECONDS } from './follow-up';
import type { AcademyState } from './state';

/** "Počnite": the link is used, and the questions are at an address without it. */
export async function beginFollowUp(formData: FormData): Promise<void> {
  const { locale } = await requestContext();
  const token = String(formData.get('token') ?? '');
  const session = await openFollowUp(await payloadClient(), token);
  if (!session) redirect(localePath(`/ponavljanje/${token}`, locale));
  (await cookies()).set(FOLLOW_UP_COOKIE, session, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  redirect(localePath('/ponavljanje/pitanja', locale));
}

const answersSchema = z.record(
  z.string().regex(/^\d{1,2}$/),
  z.union([z.number(), z.string().max(5000), z.array(z.number().nullable()).max(40), z.null()]),
);

export async function answerFollowUp(answers: unknown): Promise<AcademyState> {
  const parsed = answersSchema.safeParse(answers);
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };
  const payload = await payloadClient();
  const open = await followUpOf(payload, (await cookies()).get(FOLLOW_UP_COOKIE)?.value);
  if (!open) return { status: 'error', message: 'followUpGone' };
  const userId = relationId(open.row.user) ?? 0;
  const now = Date.now();
  await saveAnswers({ attemptId: open.attempt.id, userId, answers: parsed.data, now });
  const outcome = await submitAttempt({
    attemptId: open.attempt.id,
    answers: {},
    now,
    site: 'akademija',
  });
  if (!outcome.ok) return { status: 'error', message: 'checkTheForm' };
  await payload.update({
    collection: 'followUps',
    id: open.row.id,
    data: { answeredAt: new Date(now).toISOString(), score: outcome.grade.percent },
    overrideAccess: true,
  });
  return { status: 'success' };
}

const surveySchema = z.object({
  course: z.coerce.number().int().positive().optional(),
  worth: z.enum(['yes', 'partly', 'no']).optional(),
  used: z.enum(['yes', 'partly', 'no']).optional(),
  obstacle: z.string().trim().max(2000).optional(),
  example: z.string().trim().max(2000).optional(),
});

/** A few words about the training: at its end, or a month later. */
export async function sendSurvey(_prev: AcademyState, formData: FormData): Promise<AcademyState> {
  const parsed = surveySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };
  const { course, ...said } = parsed.data;
  if (!said.worth && !said.used) return { status: 'error', message: 'surveyPick' };

  const payload = await payloadClient();
  let enrolment: number | null = null;
  let courseId: number | null = null;
  let kind: 'end' | 'work' = 'end';
  if (course) {
    const viewer = await currentViewer();
    const found = viewer ? await enrolmentFor(viewer.id, course) : null;
    if (found?.status !== 'completed') return { status: 'error', message: 'enrolledOnly' };
    enrolment = Number(found.id);
    courseId = course;
  } else {
    const open = await followUpOf(payload, (await cookies()).get(FOLLOW_UP_COOKIE)?.value);
    if (!open) return { status: 'error', message: 'followUpGone' };
    enrolment = relationId(open.row.enrolment);
    courseId = relationId(open.row.course);
    kind = 'work';
  }
  if (!courseId || !enrolment) return { status: 'error', message: 'checkTheForm' };
  const there = await payload.count({
    collection: 'courseSurveys',
    where: { and: [{ enrolment: { equals: enrolment } }, { kind: { equals: kind } }] },
    overrideAccess: true,
  });
  if (!there.totalDocs) {
    await payload.create({
      collection: 'courseSurveys',
      data: { course: courseId, enrolment, kind, ...said },
      overrideAccess: true,
    });
  }
  return { status: 'success', message: 'surveyThanks' };
}
