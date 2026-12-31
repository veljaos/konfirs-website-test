import { acceptedNow } from '@/lib/legal/store';
import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { enrolmentFor } from '@/lib/academy/data';
import { academySettings } from '@/lib/academy/settings';
import {
  answersOf,
  examFor,
  secondsLeft,
  shownQuestions,
  startAttempt,
  testOf,
} from '@/lib/academy/exam/attempt';
import { oneScreen, supportedBrowser, wholeScreen } from '@/lib/academy/proctor/rules';
import { recordFlag } from '@/lib/academy/proctor/record';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { startCheck } from '@/lib/academy/flow';
import { forReader, requestContext } from '@/lib/request-context';
import { checkSeb } from '../_seb';

/**
 * Start a watched attempt and hand the questions straight back.
 *
 * A watched test cannot reload the page between the checks and the first
 * question: the camera and the screen share would be lost, and asking for
 * them again would be worse than pointless. So the gate stays mounted and
 * this route gives it everything the runner needs.
 *
 * Every refusal here is the server's: the browser, the share, the number of
 * screens and the Safe Exam Browser keys are all checked again, whatever the
 * page said about them.
 */

const bodySchema = z.object({
  test: z.coerce.number().int().positive(),
  course: z.coerce.number().int().positive().optional(),
  screens: z.coerce.number().int().min(0).max(16).optional(),
  displaySurface: z.string().max(40).optional(),
  consent: z.literal(true),
  trial: z.boolean().optional(),
});

function refuse(reason: string, status = 400): Response {
  return Response.json({ ok: false, reason }, { status });
}

export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return refuse('signInFirst', 401);

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return refuse('checkTheForm');

  const { site, locale } = await requestContext();
  const found = await testOf({ testId: parsed.data.test, locale });
  if (!found || (found as { _status?: string })._status === 'draft')
    return refuse('trainingGone', 404);

  const courseId = parsed.data.course ?? relationId(found.course);
  if (courseId === null) return refuse('trainingGone', 404);

  const enrolment = await enrolmentFor(viewer.id, courseId);
  if (!enrolment) return refuse('enrolledOnly', 403);
  const test = examFor(found, enrolment);
  const level = Number(test.proctoring ?? 0);

  const userAgent = request.headers.get('user-agent') ?? '';
  const slug = await courseSlug(courseId);

  if (level > 0) {
    const browser = supportedBrowser(userAgent);
    if (!browser.ok) {
      return refuse(browser.reason === 'phone' ? 'proctorPhoneRefused' : 'proctorBrowserRefused');
    }
    if (!wholeScreen(parsed.data.displaySurface)) return refuse('proctorShareWrong');
    if (!oneScreen(parsed.data.screens)) return refuse('proctorSecondScreen');
  }

  if (level === 2) {
    if (!slug) return refuse('trainingGone', 404);
    const verdict = await checkSeb({ request, test: test as never, slug });
    if (!verdict.ok) return refuse('sebRefused', 403);
  }

  const settings = await academySettings(locale);
  if (level > 0 && !settings?.proctoringConsent) return refuse('proctorConsentMissing');

  if (parsed.data.trial) {
    const payload = await payloadClient();
    const course = await payload.findByID({
      collection: 'courses',
      id: courseId,
      depth: 0,
      overrideAccess: true,
    });
    const attempt = await startCheck({
      kind: { use: 'trial' },
      course: course as unknown as Record<string, unknown>,
      enrolment,
      userId: viewer.id,
      locale,
      now: Date.now(),
      site,
    });
    if (!attempt) return refuse('checkNothingToAsk', 404);
    return Response.json({
      ok: true,
      attempt: Number(attempt.id),
      resumed: false,
      oneAtATime: test.oneAtATime === true,
      questions: await forReader(shownQuestions(attempt), locale),
      saved: answersOf(attempt),
      secondsLeft: null,
      retentionDays: null,
    });
  }

  const result = await startAttempt({
    test,
    userId: viewer.id,
    courseId,
    locale,
    extraAttempts: Number(enrolment.extraAttempts ?? 0),
    enrolmentId: Number(enrolment.id),
    now: Date.now(),
    site,
    proctoring:
      level > 0
        ? {
            consentText: settings?.proctoringConsent ?? '',
            acceptedTexts: await acceptedNow(await payloadClient(), ['nadzirani-ispit']),
            userAgent,
            screens: parsed.data.screens ?? null,
            displaySurface: parsed.data.displaySurface ?? null,
            sebVerified: level === 2,
          }
        : null,
  });

  if (!result.ok) {
    return refuse(
      result.reason === 'attempts-spent'
        ? 'testNoAttemptsLeft'
        : result.reason === 'needs-proctoring'
          ? 'proctorConsentMissing'
          : 'trainingGone',
    );
  }

  // A watched attempt that is being resumed means the page was reloaded, or
  // the browser came back from somewhere. Nothing is failed for it; it is
  // written down, and a person reads it with the rest.
  if (level > 0 && result.resumed) {
    await recordFlag({
      attempt: Number(result.attempt.id),
      flag: 'reloaded',
      userId: viewer.id,
    });
  }

  const now = Date.now();
  return Response.json({
    ok: true,
    attempt: Number(result.attempt.id),
    resumed: result.resumed,
    oneAtATime: test.oneAtATime === true,
    questions: await forReader(shownQuestions(result.attempt), locale),
    saved: answersOf(result.attempt),
    secondsLeft: secondsLeft(result.attempt, now),
    retentionDays: settings?.retentionDays ?? null,
  });
}

async function courseSlug(courseId: number): Promise<string | null> {
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'courses', id: courseId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { slug?: unknown } | null;
  return typeof row?.slug === 'string' ? row.slug : null;
}
