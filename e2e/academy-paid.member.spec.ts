import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';
import { haveAccount } from './sign-in';
import { academy, api, findOne, post, PAID_SLUG } from './academy';

/**
 * The paid path, end to end: a firm buys seats on a pro forma, the payment is
 * marked, somebody takes a seat, attendance is marked, and the Sertifikat is
 * issued and can be verified by a stranger with the number alone.
 *
 * The two administrator steps, marking the payment and marking who was there,
 * go through the API: this test is about the buyer and the learner, and both
 * of those steps are one field in the admin.
 */

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
/*
 * The pro forma and the Potvrda are drawn by Liro Folio, which is a separate
 * and private service: it is here on a development machine and it is not in
 * CI, where there is no licence to check it out. Without it an order is
 * still placed and still carries its number, but the page cannot say
 * "Čekamo uplatu" over a document that does not exist, so the journey is
 * skipped rather than failed. `money.member.spec.ts` skips for the same
 * reason and says so in the same words.
 */
test.skip(
  !process.env.LIRO_FOLIO_URL,
  'Set LIRO_FOLIO_URL to the invoice engine to walk this journey.',
);

test.describe.configure({ mode: 'serial' });
// The longest journey in the suite: a purchase, a payment, a seat, a live
// session, two sittings of the final test and two documents.
test.setTimeout(300_000);

interface Order {
  id: number;
  proformaNumber?: string;
  paymentReference?: string;
  status?: string;
  seats?: number;
  ipsQr?: string;
}
interface Seat {
  id: number;
  token?: string;
  status?: string;
}
interface Certificate {
  id: number;
  number?: string;
  status?: string;
  kind?: string;
  needsSignature?: boolean;
}
interface Session {
  id: number;
  attendance?: unknown[];
}

/**
 * Sitting the final test, right or wrong.
 *
 * The watch is turned off for the length of the attempt and put back
 * afterwards: a camera and a shared screen cannot be scripted, and what this
 * test is about is the completion rule, not the watching. The watching has
 * its own journey.
 */
async function submit(page: Page, testId: number, how: 'right' | 'wrong'): Promise<void> {
  // `_status` goes with it: a test keeps drafts, so a change saved without
  // it lands in a draft and the published page goes on as before.
  await api(page, `/tests/${String(testId)}`, {
    method: 'PATCH',
    data: { proctoring: '0', _status: 'published' },
  });
  try {
    await page.goto(academy(`/ispit/${PAID_SLUG}`));
    // The page may still be showing the result of the attempt before this
    // one, so the new attempt starts first and the questions are what is
    // followed from here.
    const begin = page.getByRole('button', { name: /Počnite test|Nastavite test/ }).first();
    if (!(await begin.count())) {
      // No way in means the page is saying something else: that the
      // attempts are spent, or that the test is not published. Say which.
      throw new Error(
        `No way into the test. The page says: ${await page.locator('main').innerText()}`,
      );
    }
    await begin.click();

    const question = page.getByText(/Pitanje \d+ od \d+/).first();
    await expect(question).toBeVisible({ timeout: 20_000 });

    // One question per screen, no going back, and the last button sends the
    // attempt in: answer what is on the screen and pass it on, until the
    // result appears. Every click is given a deadline of its own, because a
    // button that is busy sending would otherwise be waited on until the
    // whole test times out.
    const result = page.getByText(/Položeno|Nije položeno|Na pregledu/).first();
    for (let screen = 0; screen < 12; screen += 1) {
      if (await result.isVisible().catch(() => false)) break;
      if (!(await question.isVisible().catch(() => false))) break;
      await answer(page, how);
      const next = page.getByRole('button', { name: /Dalje|Pošaljite|Završite|Predajte/ }).first();
      if (!(await next.count())) break;
      await next.click({ timeout: 10_000 }).catch(() => undefined);
      await page.waitForTimeout(700);
    }

    await expect(result).toBeVisible({ timeout: 20_000 });
  } finally {
    await api(page, `/tests/${String(testId)}`, {
      method: 'PATCH',
      data: { proctoring: '1', _status: 'published' },
    });
  }
}

/** The right or the wrong answer to whichever question is on the screen. */
async function answer(page: Page, how: 'right' | 'wrong'): Promise<void> {
  const right: Record<string, string[]> = {
    'rok za prigovor': ['Osam dana od uručenja'],
    'dokumentaciju koja se obavezno': [
      'Dokazi na koje se prigovor poziva',
      'Spisak primedbi po stavkama zapisnika',
    ],
  };
  const wrong: Record<string, string[]> = {
    'rok za prigovor': ['Nema roka'],
    'dokumentaciju koja se obavezno': ['Izvod iz banke za celu godinu'],
  };

  const prompt = (await page.getByRole('main').innerText()).toLowerCase();
  const table = how === 'right' ? right : wrong;
  for (const [needle, options] of Object.entries(table)) {
    if (!prompt.includes(needle)) continue;
    // Chosen through the DOM, and only when it is not chosen already: a
    // click on an option that is already ticked takes it back, and a
    // half-answered multiple choice scores half, which is what made this
    // test fail at sixty-seven per cent.
    for (const option of options) {
      await page.evaluate((label) => {
        const inputs = [...document.querySelectorAll('main input')] as HTMLInputElement[];
        for (const input of inputs) {
          if (input.type !== 'checkbox' && input.type !== 'radio') continue;
          const near = input.closest('label') ?? document.querySelector(`label[for="${input.id}"]`);
          const text = (near?.textContent ?? '').trim();
          if (text !== label) continue;
          if (!input.checked) input.click();
          return;
        }
      }, option);
      await page.waitForTimeout(120);
    }
    return;
  }

  // The written question: the accepted answer, or something that is not.
  const written = page.locator('main input[type="text"], main textarea');
  if (await written.count()) {
    await written.first().fill(how === 'right' ? 'rešenjem' : 'ne znam');
  }
}

test('a paid seminar: pro forma, payment, seats, attendance, Sertifikat', async ({ page }) => {
  // The training page offers a purchase, not an enrolment.
  await page.goto(academy(`/kursevi/${PAID_SLUG}`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Poreski postupak');

  const buy = page.getByRole('link', { name: 'Kupite' }).first();
  if (await buy.count()) await buy.click();
  else await page.goto(academy(`/kupovina/${PAID_SLUG}`));

  // Two seats, paid by transfer. The company fills itself in from its PIB.
  // The seat count is a stepper, not a field: two seats is one press.
  await page.getByRole('button', { name: 'Jedno mesto više' }).click();
  await page.fill('#checkout-pib', '114457216');
  const name = page.locator('#checkout-name');
  if (!(await name.inputValue())) await name.fill('Konfirs d.o.o. Beograd');
  await page.getByRole('button', { name: 'Kupi i plati' }).first().click();

  // The order waits for the payment, and says so without promising more. A
  // second run of the suite finds the pro forma from the first, which the
  // page says rather than making another one.
  await expect(page.getByText('Čekamo uplatu')).toBeVisible({ timeout: 20_000 });

  const order = await findOne<Order>(page, 'orders', 'where[kind][equals]=course&sort=-createdAt');
  expect(order?.seats).toBe(2);
  expect(order?.status).toBe('issued');
  // One number: the one the predračun itself carries, from the gapless series.
  expect(order?.proformaNumber).toMatch(/^KA-P-\d{4}-\d{6}$/);
  expect(order?.paymentReference ?? '').toMatch(/^\d{12}$/);

  // The pro forma itself: its number, and the IPS QR a bank app can read.
  await page.goto(academy(`/nalog/predracun/${String(order?.proformaNumber)}`));
  await expect(page.getByText(String(order?.proformaNumber)).first()).toBeVisible();
  await expect(
    page.locator('img[alt*="IPS"], svg[aria-label*="IPS"], canvas').first(),
  ).toBeVisible();
  expect(order?.ipsQr ?? '').toContain('K:PR');

  // Veljko marks the payment. The seats are made by the order's own hook.
  await api(page, `/orders/${String(order?.id)}`, {
    method: 'PATCH',
    data: { status: 'paid', paidAt: new Date().toISOString() },
  });

  // Paying makes the seats: two bought, the buyer's own taken at once,
  // because somebody who paid should not have to invite themselves.
  await page.goto(academy(`/nalog/obuke/mesta/${String(order?.id)}`));
  // The counts are four stats now, each a label above its figure, rather
  // than one sentence: "Kupljeno" and "Zauzeto" with their numbers.
  const stat = (label: string) =>
    page.locator('dl > div').filter({ has: page.getByText(label, { exact: true }) });
  await expect(stat('Kupljeno')).toContainText('2');
  await expect(stat('Zauzeto')).toContainText('1');

  // The other seat is given away, and waits for whoever opens the link.
  await page.fill('#seat-emails', 'urednik@konfirs.com');
  await page.getByRole('button', { name: 'Pozovite' }).first().click();
  await expect(page.getByText('urednik@konfirs.com')).toBeVisible();

  const seat = await findOne<Seat>(
    page,
    'courseSeats',
    `where[order][equals]=${String(order?.id)}&where[status][equals]=invited`,
  );
  expect(seat?.token).toBeTruthy();

  // This seminar is finished by being there and by passing the test at the
  // end, which is what its page promises. Both have to happen.
  const course = await findOne<{ id: number }>(page, 'courses', `where[slug][equals]=${PAID_SLUG}`);
  const enrolment = await findOne<{ id: number; user?: number }>(
    page,
    'enrolments',
    `where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(enrolment?.user).toBeTruthy();

  // The run starts from a clean slate: no attempt and no document left over
  // from an earlier run.
  const test1 = await findOne<{ id: number }>(
    page,
    'tests',
    `where[course][equals]=${String(course?.id)}`,
  );
  const spent = await api<{ docs: { id: number }[] }>(
    page,
    `/testAttempts?where[test][equals]=${String(test1?.id)}&limit=50&depth=0`,
  );
  for (const row of spent.docs) {
    await api(page, `/testAttempts/${String(row.id)}`, { method: 'DELETE' });
  }
  const old = await api<{ docs: { id: number }[] }>(
    page,
    `/certificates?where[course][equals]=${String(course?.id)}&limit=50&depth=0`,
  );
  for (const row of old.docs) {
    await api(page, `/certificates/${String(row.id)}`, { method: 'DELETE' });
  }

  const session = await findOne<Session>(page, 'liveSessions', 'sort=-createdAt');
  await api(page, `/liveSessions/${String(session?.id)}`, {
    method: 'PATCH',
    data: { attendance: [{ user: enrolment?.user, present: true }] },
  });

  // Attendance alone is not enough: the test is still to come, so there is
  // no document yet.
  const afterAttendance = await findOne<Certificate>(
    page,
    'certificates',
    `where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(afterAttendance).toBeUndefined();

  // Veljko writes the two sentences the law asks for, and the watched test
  // can be published. Until then it is a draft, deliberately.
  await api(page, '/globals/academy', {
    method: 'POST',
    data: {
      proctoringConsent:
        'Tokom ispita se snima slika sa kamere i sadržaj ekrana, radi provere da ispit radite sami.',
      retentionDays: 30,
    },
  });
  await api(page, `/tests/${String(test1?.id)}`, {
    method: 'PATCH',
    data: { _status: 'published' },
  });

  // A failed attempt leaves the training unfinished and issues nothing.
  await submit(page, Number(test1?.id), 'wrong');
  const afterFailure = await findOne<Certificate>(
    page,
    'certificates',
    `where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(afterFailure).toBeUndefined();

  // Passing it finishes the training, and the documents follow.
  await submit(page, Number(test1?.id), 'right');

  // Every Sertifikat waits for the signature now, so what follows passing is
  // a document in the queue rather than one a stranger can already check.
  await expect
    .poll(
      async () => {
        const row = await findOne<Certificate>(
          page,
          'certificates',
          `where[kind][equals]=sertifikat&where[course][equals]=${String(course?.id)}&sort=-createdAt`,
        );
        return row?.status ?? 'none';
      },
      { timeout: 30_000 },
    )
    .toBe('queued');

  const certificate = await findOne<Certificate>(
    page,
    'certificates',
    `where[kind][equals]=sertifikat&where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(certificate?.needsSignature).toBe(true);

  // The badge is made with the document, so it can travel inside the PDF,
  // but nobody can fetch it until the signed Sertifikat is released. Fetched
  // from inside the page: Node does not resolve *.konfirs.localhost.
  const badgeStatus = await page.evaluate(async (number) => {
    const response = await fetch(`/api/akademija/bedz/${number}`);
    return response.status;
  }, String(certificate?.number));
  expect(badgeStatus).toBe(404);

  // The verification page says what is true: the document is not out yet.
  await page.goto(academy(`/provera/${String(certificate?.number)}`));
  await expect(page.getByText('Dokument važi.')).toHaveCount(0);

  // Veljko signs it. There is no key here, so the release is the same update
  // the signing queue makes once eUprava hands the file back.
  await api(page, `/certificates/${String(certificate?.id)}`, {
    method: 'PATCH',
    data: { status: 'issued', issuedAt: new Date().toISOString() },
  });

  // A stranger with the number alone sees that it stands, and nothing else.
  await page.goto(academy(`/provera/${String(certificate?.number)}`));
  await expect(page.getByText('Dokument važi.')).toBeVisible();
  await expect(page.getByText(String(certificate?.number))).toBeVisible();
  await expect(page.getByText('Poreski postupak u praksi')).toBeVisible();
  // Four things and no more. The page carries no e-mail address, no score
  // and nothing else about the person; the footer's own address is Konfirs's.
  const main = page.getByRole('main');
  await expect(main).not.toContainText('@');
  await expect(main).not.toContainText('Rezultat');
  await expect(main).not.toContainText('%');
});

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
  // The seminar's own final test, found through its training rather than by
  // its level: another journey turns the watch off for a moment while it
  // sits the same test, and this one must still know which test it is.
  const course = await findOne<{ id: number }>(page, 'courses', `where[slug][equals]=${PAID_SLUG}`);
  const test1 = await findOne<Test>(
    page,
    'tests',
    `where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(test1?.id).toBeTruthy();
  const testId = String(test1?.id);
  await api(page, `/tests/${testId}`, {
    method: 'PATCH',
    data: { proctoring: '1', _status: 'published' },
  });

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
  await expect(page.getByRole('heading', { name: 'Nadzirani ispiti na pregledu' })).toBeVisible();
  await expect(page.locator(`a[href*="attempt=${String(attemptId)}"]`).first()).toBeVisible();

  const recorded = await api<{ totalDocs: number }>(
    page,
    `/proctorRecordings?where[attempt][equals]=${String(attemptId)}&where[stream][equals]=face&limit=1&depth=0`,
  );

  // The timeline: what the camera noted, in words, and two decisions,
  // neither of them made by the software.
  await page.goto(academy(`/admin/pregled?attempt=${String(attemptId)}`));
  await expect(page.getByText('Nema lica na slici').first()).toBeVisible();
  await expect(
    page.getByText('Strana je ponovo učitana dok je ispit trajao').first(),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Poništite pokušaj' })).toBeVisible();

  // The decision is the attempt's own status, with who decided it kept
  // beside it: there is no separate verdict to disagree with it.
  //
  // The button is pressed until the decision is in the database rather than
  // once: this is the admin, where the page is painted long before React
  // has hold of it, and a click that lands in that gap does nothing at all.
  // Deciding twice is refused by the server, so pressing again is safe.
  const accept = page.getByRole('button', { name: 'Nema zloupotrebe' });
  await expect
    .poll(
      async () => {
        if (await accept.isVisible().catch(() => false)) {
          // Bounded: once the decision is in, the button is gone, and an open
          // click would wait for it until the whole poll runs out.
          await accept.click({ timeout: 2_000 }).catch(() => undefined);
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
  await expect(page.getByRole('button', { name: 'Poništite pokušaj' })).toBeHidden();

  const decided = await findOne<Attempt>(
    page,
    'testAttempts',
    `where[id][equals]=${String(attemptId)}`,
  );
  expect(decided?.review?.decidedBy).toBeTruthy();
  expect(decided?.review?.decidedAt).toBeTruthy();

  // Decided, so the recording has done what it was for and is gone; that it
  // was opened stays written down.
  const kept = await api<{ totalDocs: number }>(
    page,
    `/proctorRecordings?where[attempt][equals]=${String(attemptId)}&limit=1&depth=0`,
  );
  expect(kept.totalDocs).toBe(0);
  if (recorded.totalDocs) {
    const opened = await api<{ totalDocs: number }>(
      page,
      `/recordingViews?where[attempt][equals]=${String(attemptId)}&limit=1&depth=0`,
    );
    expect(opened.totalDocs).toBeGreaterThan(0);
  }
});
