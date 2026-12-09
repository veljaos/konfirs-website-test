'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { requestContext } from '@/lib/request-context';
import { enrolmentFor } from '../data';
import { academySettings } from '../settings';
import type { AcademyState } from '../state';
import { saveAnswers, startAttempt, submitAttempt, testOf, type TestRow } from './attempt';

/**
 * What a learner can do to an attempt from a page.
 *
 * Every one of these reads the test and the enrolment back from the database
 * rather than believing the form, and every one writes the time from the
 * server clock. The form carries answers and nothing else that matters.
 */

const beginSchema = z.object({
  test: z.coerce.number().int().positive(),
  course: z.coerce.number().int().positive().optional(),
  userAgent: z.string().max(400).optional(),
  screens: z.coerce.number().int().min(0).max(16).optional(),
  displaySurface: z.string().max(40).optional(),
});

const answerSchema = z.object({
  attempt: z.coerce.number().int().positive(),
  answers: z.string().max(100_000),
});

const finishSchema = z.object({
  attempt: z.coerce.number().int().positive(),
  test: z.coerce.number().int().positive(),
  answers: z.string().max(100_000),
});

function parseAnswers(raw: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

async function testForLearner(testId: number): Promise<TestRow | null> {
  const { locale } = await requestContext();
  const test = await testOf({ testId, locale });
  // A draft test is a test nobody may sit: the attempt would be graded
  // against questions that are still being written.
  return test && (test as { _status?: string })._status !== 'draft' ? test : null;
}

/** Start or resume an attempt. */
export async function beginAttempt(_prev: AcademyState, formData: FormData): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = beginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };

  const test = await testForLearner(parsed.data.test);
  if (!test) return { status: 'error', message: 'trainingGone' };

  const courseId = parsed.data.course ?? relationId(test.course) ?? null;
  const enrolment = courseId ? await enrolmentFor(viewer.id, courseId) : null;
  if (courseId && !enrolment) return { status: 'error', message: 'enrolledOnly' };

  const { site, locale } = await requestContext();
  const level = Number(test.proctoring ?? 0);
  let proctoring: Parameters<typeof startAttempt>[0]['proctoring'] = null;

  if (level > 0) {
    // The words the learner agreed to are kept on the attempt as they stood
    // on the day, so a later edit to the policy cannot rewrite what somebody
    // was told.
    const settings = await academySettings(locale);
    if (!settings?.proctoringConsent) return { status: 'error', message: 'proctorConsentMissing' };
    proctoring = {
      consentText: settings.proctoringConsent,
      userAgent: parsed.data.userAgent ?? null,
      screens: parsed.data.screens ?? null,
      displaySurface: parsed.data.displaySurface ?? null,
      sebVerified: false,
    };
  }

  const result = await startAttempt({
    test,
    userId: viewer.id,
    enrolmentId: enrolment ? Number(enrolment.id) : null,
    now: Date.now(),
    site,
    proctoring,
  });

  if (!result.ok) {
    const message =
      result.reason === 'attempts-spent'
        ? 'testNoAttemptsLeft'
        : result.reason === 'no-enrolment'
          ? 'enrolledOnly'
          : result.reason === 'needs-proctoring'
            ? 'proctorConsentMissing'
            : 'trainingGone';
    return { status: 'error', message };
  }

  revalidatePath('/nalog/obuke');
  return { status: 'success', message: result.resumed ? 'testContinue' : 'testStart' };
}

/** Save what has been answered so far. Called as the learner moves on. */
export async function keepAnswers(_prev: AcademyState, formData: FormData): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = answerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };

  const saved = await saveAnswers({
    attemptId: parsed.data.attempt,
    userId: viewer.id,
    answers: parseAnswers(parsed.data.answers),
    now: Date.now(),
  });
  return saved ? { status: 'success' } : { status: 'error', message: 'checkTheForm' };
}

/** Send the answers in and grade them. */
export async function finishAttempt(
  _prev: AcademyState,
  formData: FormData,
): Promise<AcademyState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = finishSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: 'error', message: 'checkTheForm' };

  const test = await testForLearner(parsed.data.test);
  if (!test) return { status: 'error', message: 'trainingGone' };

  const payload = await payloadClient();
  const row = (await payload
    .findByID({
      collection: 'testAttempts',
      id: parsed.data.attempt,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as { user?: unknown } | null;
  if (!row || relationId(row.user) !== viewer.id) {
    return { status: 'error', message: 'checkTheForm' };
  }

  const { site } = await requestContext();
  const outcome = await submitAttempt({
    test,
    attemptId: parsed.data.attempt,
    answers: parseAnswers(parsed.data.answers),
    now: Date.now(),
    site,
  });

  revalidatePath('/nalog/obuke');
  if (!outcome.ok) {
    return {
      status: outcome.reason === 'too-late' ? 'error' : 'error',
      message: outcome.reason === 'too-late' ? 'testTimeUp' : 'checkTheForm',
    };
  }
  return {
    status: 'success',
    message: outcome.status === 'review' ? 'testUnderReview' : 'testResult',
  };
}
