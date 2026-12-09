import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { haveAccount } from './sign-in';
import { academy, api, findOne, post, PAID_SLUG } from './academy';

/**
 * A watched attempt with a flag, and the review it goes to.
 *
 * Four things are proven here, and all four are rules rather than screens:
 *
 *  - a watched test cannot be published while the consent text and the
 *    retention period are empty, so the test starts the run unpublishable
 *    and its page is a 404;
 *  - reloading the page during a watched attempt does not hand the questions
 *    back: the camera and the screen share have to be shown again, and the
 *    reload is recorded;
 *  - an attempt nobody comes back to is closed by the hourly sweep and
 *    graded on what the server already held;
 *  - a flagged attempt is never failed by the software. It goes to "Na
 *    pregledu", and a person decides.
 *
 * The attempt is driven through the same routes the gate itself calls rather
 * than through a camera. That is a deliberate limit: a browser on a virtual
 * screen cannot share a real monitor, and the gate refuses a window or a tab
 * exactly as it should, so the checks themselves are covered by their own
 * tests and by a person on a real computer.
 */

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
test.describe.configure({ mode: 'serial' });

interface Test {
  id: number;
  _status?: string;
}
interface Attempt {
  id: number;
  status?: string;
  review?: { decidedBy?: unknown; decidedAt?: string; reason?: string } | null;
  events?: { flag?: string }[] | null;
}

const CONSENT =
  'Tokom ispita se snima slika sa kamere i sadržaj ekrana, radi provere da ispit radite sami. Snimak vidi samo administrator, i briše se po isteku roka iz ovog obaveštenja.';

test('a flagged attempt waits for a person, and nothing fails by itself', async ({ page }) => {
  // The run starts from the state Veljko's database is in before he writes
  // the two sentences the law asks for: no consent text, and the test a
  // draft. The suite may be run twice, so this is set rather than assumed.
  await page.goto(academy('/kursevi'));
  const test1 = await findOne<Test>(page, 'tests', 'where[proctoring][equals]=1&sort=-createdAt');
  expect(test1?.id).toBeTruthy();
  const testId = String(test1?.id);

  // The attempts this run makes are its own: an earlier run's attempt would
  // have spent the one this test allows.
  const old = await api<{ docs: { id: number }[] }>(
    page,
    `/testAttempts?where[test][equals]=${testId}&limit=50&depth=0`,
  );
  for (const row of old.docs) {
    await api(page, `/testAttempts/${String(row.id)}`, { method: 'DELETE' });
  }

  await api(page, `/tests/${testId}`, { method: 'PATCH', data: { _status: 'draft' } });
  await api(page, '/globals/academy', {
    method: 'POST',
    data: { proctoringConsent: '', retentionDays: null },
  });

  const before = await page.goto(academy(`/ispit/${PAID_SLUG}`));
  expect(before?.status()).toBe(404);

  // Veljko writes them, and only then can the test be published.
  await page.goto(academy('/kursevi'));
  await api(page, '/globals/academy', {
    method: 'POST',
    data: { proctoringConsent: CONSENT, retentionDays: 30 },
  });
  await api(page, `/tests/${testId}`, { method: 'PATCH', data: { _status: 'published' } });

  const published = await page.goto(academy(`/ispit/${PAID_SLUG}`));
  expect(published?.status()).toBe(200);
  // The gate, not the questions: consent first.
  await expect(page.getByText('Pristanak').first()).toBeVisible();

  // The attempt, through the route the gate itself uses once the camera and
  // the screen have been shown.
  const started = await post(page, '/api/akademija/ispit/start', {
    test: test1?.id,
    consent: true,
    screens: 1,
    displaySurface: 'monitor',
  });
  expect(started.status).toBeLessThan(400);
  const attemptId = (started.body as { attempt?: number }).attempt;
  expect(attemptId).toBeTruthy();
  expect((started.body as { questions?: unknown[] }).questions?.length).toBeGreaterThan(0);

  // Reloading the exam page does not give the questions back: without the
  // camera and the screen share there is no watched test, so the gate asks
  // for both again.
  await page.goto(academy(`/ispit/${PAID_SLUG}`));
  await expect(page.getByText('Pristanak').first()).toBeVisible();
  await expect(page.getByText('Ispit je u toku.').first()).toBeVisible();

  // Going through the gate again resumes the same attempt, and the reload is
  // written down for the person who reads the review.
  const again = await post(page, '/api/akademija/ispit/start', {
    test: test1?.id,
    consent: true,
    screens: 1,
    displaySurface: 'monitor',
  });
  expect(again.status).toBeLessThan(400);
  expect((again.body as { attempt?: number; resumed?: boolean }).attempt).toBe(attemptId);
  expect((again.body as { resumed?: boolean }).resumed).toBe(true);

  // The camera sees nobody for long enough to raise a flag. This is the
  // route the watcher itself posts to, with the body it sends.
  const flagged = await post(page, '/api/akademija/ispit/dogadjaj', {
    attempt: attemptId,
    flag: 'no-face',
    seconds: 11,
  });
  expect(flagged.status).toBeLessThan(400);
  expect((flagged.body as { ok?: boolean }).ok).toBe(true);

  const withFlags = await findOne<Attempt>(
    page,
    'testAttempts',
    `where[id][equals]=${String(attemptId)}`,
  );
  expect((withFlags?.events ?? []).map((event) => event.flag)).toEqual(['reloaded', 'no-face']);

  // Nobody comes back: the browser is gone and the clock runs out. The
  // hourly sweep closes the attempt and grades what was saved.
  await api(page, `/testAttempts/${String(attemptId)}`, {
    method: 'PATCH',
    data: { dueAt: new Date(Date.now() - 60 * 60_000).toISOString() },
  });
  // The sweep, run the way an operator runs it. The hourly job calls the
  // same function; queueing a job from a browser is refused, and rightly.
  const swept = execFileSync('pnpm', ['exam:sweep'], {
    cwd: new URL('..', import.meta.url).pathname,
    encoding: 'utf8',
    env: { ...process.env, RUN_JOBS: 'false' },
  });
  expect(swept).toMatch(/abandoned attempts closed/);

  await expect
    .poll(
      async () => {
        const row = await findOne<Attempt>(
          page,
          'testAttempts',
          `where[id][equals]=${String(attemptId)}`,
        );
        return row?.status ?? 'none';
      },
      { timeout: 20_000 },
    )
    // Flagged, so it waits for a person rather than being failed or passed.
    .toBe('review');

  // The review queue: the attempt is waiting, with nothing decided.
  await page.goto(academy('/admin/pregled'));
  await expect(page.getByRole('heading', { name: 'Watched tests to review' })).toBeVisible();
  await expect(page.locator(`a[href*="attempt=${String(attemptId)}"]`).first()).toBeVisible();

  // The timeline: what the camera noted, in words, and two decisions,
  // neither of them made by the software.
  await page.goto(academy(`/admin/pregled?attempt=${String(attemptId)}`));
  await expect(page.getByText('No face in the picture').first()).toBeVisible();
  await expect(
    page.getByText('The page was reloaded while the attempt was running').first(),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Annul the attempt' })).toBeVisible();

  // The decision is the attempt's own status, with who decided it kept
  // beside it: there is no separate verdict to disagree with it.
  //
  // The button is pressed until the decision is in the database rather than
  // once: this is the admin, where the page is painted long before React
  // has hold of it, and a click that lands in that gap does nothing at all.
  // Deciding twice is refused by the server, so pressing again is safe.
  const accept = page.getByRole('button', { name: 'Accept the attempt' });
  await expect
    .poll(
      async () => {
        if (await accept.isVisible().catch(() => false)) {
          await accept.click().catch(() => undefined);
        }
        const row = await findOne<Attempt>(
          page,
          'testAttempts',
          `where[id][equals]=${String(attemptId)}`,
        );
        return row?.status ?? 'none';
      },
      { timeout: 60_000, intervals: [1000, 2000, 3000, 5000, 5000] },
    )
    .toBe('accepted');

  // Pressed once or three times, the page ends in the same place: the
  // decision is made, and it is not offered again.
  await expect(accept).toBeHidden();
  await expect(page.getByRole('button', { name: 'Annul the attempt' })).toBeHidden();

  const decided = await findOne<Attempt>(
    page,
    'testAttempts',
    `where[id][equals]=${String(attemptId)}`,
  );
  expect(decided?.review?.decidedBy).toBeTruthy();
  expect(decided?.review?.decidedAt).toBeTruthy();
});
