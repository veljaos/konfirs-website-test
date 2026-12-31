import { expect, test, type Page } from '@playwright/test';
import { academy, FREE_SLUG } from './academy';

/**
 * What the Akademija API hands to somebody with no session at all.
 *
 * The pages gated correctly while the API did not, so this test asks the API
 * directly, without a cookie, and checks every Akademija collection. A new
 * collection that forgets its access rule fails here rather than in a review.
 */

/** Read a collection the way an anonymous caller would. */
async function anonymous(
  page: Page,
  path: string,
): Promise<{ status: number; docs: Record<string, unknown>[] }> {
  return await page.evaluate(async (url) => {
    const response = await fetch(url, { credentials: 'omit' });
    const body = (await response.json().catch(() => ({}))) as { docs?: Record<string, unknown>[] };
    return { status: response.status, docs: body.docs ?? [] };
  }, path);
}

test('a visitor reads only preview lessons, and never a join link', async ({ page }) => {
  await page.goto(academy('/kursevi'));

  const lessons = await anonymous(page, '/api/lessons?limit=200&depth=0');
  expect(lessons.status).toBe(200);
  expect(lessons.docs.length).toBeGreaterThan(0);
  for (const lesson of lessons.docs) {
    expect(lesson.preview, `lesson ${String(lesson.slug)} is not a preview`).toBe(true);
    expect(lesson._status).toBe('published');
    expect(lesson.notes ?? null).toBeNull();
  }

  // The two gated lessons of the free training, by name: these are the ones
  // that came back in full before the rule was written.
  const gated = await anonymous(
    page,
    `/api/lessons?where[slug][equals]=${FREE_SLUG}-prihod-i-trosak&depth=0`,
  );
  expect(gated.docs).toHaveLength(0);

  // Asking for them with the old filter does not help either.
  const sneaky = await anonymous(page, '/api/lessons?where[preview][equals]=false&depth=0');
  expect(sneaky.docs).toHaveLength(0);

  const sessions = await anonymous(page, '/api/liveSessions?limit=50&depth=0');
  expect(sessions.docs).toHaveLength(0);
});

test('every other Akademija collection answers a visitor with nothing', async ({ page }) => {
  await page.goto(academy('/kursevi'));

  // Collection, and what a visitor may see of it: 'none' for an empty list
  // or a refusal, 'public' for rows that are meant to be read by anyone.
  const expected: [string, 'none' | 'public'][] = [
    ['enrolments', 'none'],
    ['lessonProgress', 'none'],
    ['courseSeats', 'none'],
    ['tests', 'none'],
    ['testAttempts', 'none'],
    ['objectives', 'none'],
    ['questions', 'none'],
    ['cases', 'none'],
    ['legalSources', 'none'],
    ['followUps', 'none'],
    ['courseSurveys', 'none'],
    ['certificates', 'none'],
    ['certificateFiles', 'none'],
    ['lessonVideos', 'none'],
    ['programWaitlist', 'none'],
    ['academyFiles', 'none'],
    ['proctorRecordings', 'none'],
    ['recordingViews', 'none'],
    ['withdrawals', 'none'],
    ['lessonQuestions', 'none'],
    ['orders', 'none'],
    // Money and credentials: added in the same round as the rules above, and
    // listed here so that they are swept with everything else.
    ['invoices', 'none'],
    ['payments', 'none'],
    ['paymentImports', 'none'],
    ['bankAccounts', 'none'],
    ['settingsChanges', 'none'],
    ['passkeys', 'none'],
    ['webauthnChallenges', 'none'],
    // Who is allowed to sign a document. The rows hold a certificate's
    // fingerprint and the holder's name, which is nobody's business but
    // the admin's.
    ['allowedSigners', 'none'],
    ['courses', 'public'],
    ['courseModules', 'public'],
    // Who teaches a training: a name and a title that are printed on the
    // course page anyway, so reading them is reading the page.
    ['instructors', 'public'],
  ];

  for (const [collection, verdict] of expected) {
    const result = await anonymous(page, `/api/${collection}?limit=100&depth=0`);
    if (verdict === 'none') {
      expect(
        result.status === 403 || result.docs.length === 0,
        `${collection} answered ${String(result.status)} with ${String(result.docs.length)} rows`,
      ).toBe(true);
    } else {
      expect(result.status, collection).toBe(200);
      for (const row of result.docs) {
        if ('_status' in row) expect(row._status, collection).toBe('published');
      }
    }
  }
});
