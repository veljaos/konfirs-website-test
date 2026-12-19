import { expect, test } from '@playwright/test';
import { haveAccount } from './sign-in';
import { academy, api, findOne, finishEveryLesson, progressOf, FREE_SLUG } from './academy';

/**
 * The free path, end to end: catalogue, enrolment, lessons, the test, the
 * document.
 *
 * It ends at the signing queue rather than at a download, and that is the
 * right end: a Potvrda carries Veljko's qualified signature, which is made on
 * his own computer with his card. So what this proves is that the document
 * was drawn, numbered and put in the queue, and that nothing was handed to
 * the learner before it was signed.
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

interface Row {
  id: number;
  status?: string;
  number?: string;
  versions?: { lang?: string; fingerprint?: string; unsignedFile?: unknown }[];
}

test('a free training: from the catalogue to a document in the signing queue', async ({ page }) => {
  // The catalogue is the Akademija home, and a seeded training says so.
  await page.goto(academy('/kursevi'));
  const card = page.getByRole('link', { name: /Čitanje bilansa za vlasnike/ }).first();
  await expect(card).toBeVisible();
  await expect(page.getByText('primer').first()).toBeVisible();

  // The training page: one action, and no price.
  await page.goto(academy(`/kursevi/${FREE_SLUG}`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Čitanje bilansa');

  // Enrolling. The page revalidates itself, so what an enrolled learner is
  // left looking at is the way in, which is also what is checked here: an
  // account that enrolled on an earlier run sees exactly the same thing.
  const enrol = page.getByRole('button', { name: 'Prijavite se' });
  if (await enrol.count()) await enrol.first().click();
  await expect(page.getByRole('link', { name: 'Nastavite' })).toBeVisible();

  await finishEveryLesson(page, FREE_SLUG);
  // Every lesson is behind us; the test is what is left.
  expect(await progressOf(page, FREE_SLUG)).toBeGreaterThanOrEqual(60);

  // On a database an earlier run has already been through, the attempts this
  // test allows are spent and its page offers no way in. The run clears its
  // own attempts rather than assuming a fresh seed.
  const course = await findOne<Row>(page, 'courses', `where[slug][equals]=${FREE_SLUG}`);
  const quiz = await findOne<Row>(page, 'tests', `where[course][equals]=${String(course?.id)}`);
  // A document that failed to be drawn, because the worker was down when an
  // earlier run went through, is cleared the same way. It is not re-issued by
  // itself: the training is already finished, so nothing asks for it again,
  // and every later run on that database reads the failed row.
  const broken = await api<{ docs: { id: number }[] }>(
    page,
    `/certificates?where[course][equals]=${String(course?.id)}&where[status][equals]=failed&limit=20&depth=0`,
  );
  for (const row of broken.docs) {
    await api(page, `/certificates/${String(row.id)}`, { method: 'DELETE' });
  }

  const spent = await api<{ docs: { id: number }[] }>(
    page,
    `/testAttempts?where[test][equals]=${String(quiz?.id)}&limit=50&depth=0`,
  );
  for (const row of spent.docs) {
    await api(page, `/testAttempts/${String(row.id)}`, { method: 'DELETE' });
  }

  // The test. The questions are drawn and shuffled per attempt, so each one
  // is answered by reading it rather than by its position.
  await page.goto(academy(`/ispit/${FREE_SLUG}`));
  await page
    .getByRole('button', { name: /Počnite test|Nastavite test/ })
    .first()
    .click();

  await page.getByRole('group').first().waitFor();

  await page.getByText('Kada je usluga izvršena ili roba predata').click();
  for (const label of ['Gotovina', 'Potraživanja od kupaca', 'Zalihe']) {
    await page.getByText(label, { exact: true }).click();
  }
  const numberField = page.locator('input[inputmode="decimal"], input[type="number"]').first();
  if (await numberField.count()) await numberField.fill('150000');
  const textFields = page.locator('input[type="text"]');
  if (await textFields.count()) await textFields.last().fill('bilans stanja');

  await page
    .getByRole('button', { name: /Pošaljite|Završite/ })
    .first()
    .click();

  // Passed, and the training counts as finished.
  await expect(page.getByText(/Prošli ste|Rezultat/).first()).toBeVisible({ timeout: 20_000 });

  await page.goto(academy('/nalog/obuke'));
  await expect(page.getByRole('heading', { name: 'Završene' })).toBeVisible();

  // The document itself: drawn, numbered, and waiting for the card.
  // The Sertifikat of this training, not the newest one on the database.
  // The paid journey issues one too, and when the two run side by side the
  // newest is as likely to be its as ours.
  const certificate = await findOne<Row>(
    page,
    'certificates',
    `where[kind][equals]=sertifikat&where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(certificate).toBeDefined();
  // The number is an HMAC of the document's own data, not a counter: four
  // groups of Crockford base 32 with a check character on the end.
  expect(certificate?.number).toMatch(/^KA-[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){3}$/);
  expect(certificate?.status).not.toBe('issued');

  // One document, three languages, each with its own fingerprint and its
  // own unsigned file waiting for the card.
  const versions = certificate?.versions ?? [];
  expect(versions.map((version) => version.lang).sort()).toEqual(['en', 'sr-Cyrl', 'sr-Latn']);
  for (const version of versions) {
    expect(version.unsignedFile, `${String(version.lang)} has no file`).toBeTruthy();
    expect(String(version.fingerprint)).toMatch(/^[0-9a-f]{64}$/);
  }
  // Three languages, three different fingerprints: each file is its own.
  expect(new Set(versions.map((version) => version.fingerprint)).size).toBe(3);

  // And the queue the administrator works from lists it.
  const queue = await api<{ docs: Row[] }>(
    page,
    '/certificates?where[status][equals]=queued&limit=50&depth=0',
  );
  expect(queue.docs.some((row) => row.number === certificate?.number)).toBe(true);

  // Nothing is handed over before it is signed: the public page says so.
  await page.goto(academy(`/provera/${String(certificate?.number)}`));
  await expect(page.getByText('Ovaj broj ne postoji kod nas.')).toBeVisible();

  // And a Potvrda, which is a different document and a different engine: it
  // is made because the learner asked for one, drawn by Liro Folio, and it
  // joins the same queue.
  await page.goto(academy('/nalog/obuke'));
  // The page before its contents are counted. It streams, and React holds
  // streamed content in a `display: none` box until it swaps it in: a
  // `count()` run the moment the document has parsed answers zero, the
  // button is never pressed and the document is never asked for.
  await expect(page.getByRole('heading', { name: 'Završene' })).toBeVisible();
  // This training's own row, not the first one on the page: when the paid
  // journey has run too there are two finished trainings here, and `.first()`
  // asked for the other one's Potvrda.
  // The row of THIS training. A nested list (a live session, a document)
  // also contains the title, so the row is the one that carries the control.
  const title = String((course as { title?: string } | undefined)?.title ?? '');
  const ask = page
    .locator('li')
    .filter({ hasText: title })
    .filter({ has: page.getByRole('button', { name: 'Zatražite potvrdu' }) })
    .first();

  // On a database this suite has already run against, the Potvrda is there
  // and the button is gone: what stands in its place is what is happening to
  // the document. Both are a pass; asking twice is what must not make two.
  if (await ask.count()) {
    await ask.getByRole('button', { name: 'Zatražite potvrdu' }).click();
  }
  // Each document has a line of its own now: its kind, then its state, so
  // a training with a Sertifikat and a Potvrda says both.
  await expect(
    page
      .locator('li')
      .filter({ hasText: /Potvrda o pohađanju:\s*čeka potpis/ })
      .first(),
  ).toBeVisible({ timeout: 30_000 });

  const potvrda = await findOne<Row>(
    page,
    'certificates',
    `where[kind][equals]=potvrda&where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(potvrda?.number).toMatch(/^KA-[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){3}$/);
  expect(potvrda?.status).toBe('queued');
  // One language, because a Potvrda is sr-Latn and nothing else.
  expect((potvrda?.versions ?? []).map((version) => version.lang)).toEqual(['sr-Latn']);

  // Asking twice does not make a second one.
  await page.goto(academy('/nalog/obuke'));
  const again = await api<{ docs: Row[] }>(
    page,
    `/certificates?where[kind][equals]=potvrda&where[course][equals]=${String(course?.id)}&limit=50&depth=0`,
  );
  expect(again.docs).toHaveLength(1);

  // And the public verification page never publishes a personal number.
  //
  // eUprava's certificate writes the holder's name followed by sixteen
  // digits, the first thirteen of which are their JMBG, in the common name,
  // and the same sixteen behind `CA:RS-` in the serial. Both used to be
  // stored whole and the common name was printed here. The signer's values
  // are written the way the worker would write them after a real signing,
  // and the page is read for any run of thirteen digits or more.
  const signedVersions = (certificate?.versions ?? []).map((version) => ({
    ...version,
    signed: true,
    signedAt: new Date().toISOString(),
    signerName: 'ПЕТАР ПЕТРОВИЋ 0101990710123001',
    signerSerial: 'CA:RS-0101990710123001',
    signerIssuer: 'EID RS Sign CA',
  }));
  await api(page, `/certificates/${String(certificate?.id)}`, {
    method: 'PATCH',
    data: { versions: signedVersions, status: 'issued', issuedAt: new Date().toISOString() },
  });

  await page.goto(academy(`/provera/${String(certificate?.number)}`));
  await expect(page.getByText('Potpisao')).toBeVisible();
  // What a reader sees, for the shape of the number.
  //
  // The page prints the document's SHA-256, and a sixty-four character hex
  // string has a run of twenty digits in it often enough; that is not a
  // personal number, so the hashes come out before the shape is looked
  // for. The number itself is searched for in the whole page, payload
  // included, because that is where a leak would hide.
  const read = (await page.locator('body').innerText()).replace(/\b[0-9a-f]{64}\b/gi, ' ');
  expect(read).not.toMatch(/\d{13,}/);
  expect(await page.content()).not.toContain('0101990710123');
  // The name is still there: an employer has a right to know who signed.
  await expect(page.getByText('ПЕТАР ПЕТРОВИЋ', { exact: false }).first()).toBeVisible();

  // And the document goes back into the queue it was in. Signing it here is
  // a stand-in for a card nobody has in a test machine; leaving it signed
  // would mean the next run finds an issued Sertifikat where it expects one
  // waiting, and fails on its own leftovers.
  await api(page, `/certificates/${String(certificate?.id)}`, {
    method: 'PATCH',
    data: {
      versions: certificate?.versions ?? [],
      status: 'queued',
      issuedAt: null,
    },
  });
});
