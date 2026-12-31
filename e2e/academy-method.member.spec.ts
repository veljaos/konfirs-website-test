import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { addDays, today } from '../src/lib/time/day';
import { academy, answerVisible, api, findOne, finishEveryLesson, type Known } from './academy';
import { haveAccount } from './sign-in';

/**
 * The acceptance test of the method, steps 2 to 5 of its section 12.
 *
 * A training is written through the admin's own interface, with nothing a
 * developer would have to do; it is refused while something is missing,
 * then published, taken on a telephone-sized screen, and its question is
 * changed afterwards. What somebody was asked must not change with it.
 */
test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
const LOG = process.env.EMAIL_LOG_FILE;
test.skip(!LOG, 'Set EMAIL_LOG_FILE so the suite can read what was sent.');
test.setTimeout(300_000);
test.use({ viewport: { width: 390, height: 844 }, actionTimeout: 20_000 });

const PICTURES = process.env.E2E_PICTURES;
const picture = async (page: Page, name: string) => {
  if (!PICTURES) return;
  const before = page.viewportSize();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${PICTURES}/${name}-${String(width)}.png`, fullPage: true });
  }
  if (before) await page.setViewportSize(before);
};

const make = async (page: Page, collection: string, data: object): Promise<number> =>
  (await api<{ doc: { id: number } }>(page, `/${collection}`, { method: 'POST', data })).doc.id;

const change = (page: Page, collection: string, id: number, data: object) =>
  api(page, `/${collection}/${String(id)}`, { method: 'PATCH', data });

const said = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [
          { type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 },
        ],
      },
    ],
  },
});

/** The last link like this in a message about this training. */
function mailed(about: string, pattern: RegExp): string {
  const lines = readFileSync(String(LOG), 'utf8').trim().split('\n').reverse();
  for (const line of lines) {
    const { links = [], subject } = JSON.parse(line) as { links?: string[]; subject: string };
    if (!subject.includes(about)) continue;
    const found = links.find((one) => pattern.test(one));
    if (found) return found;
  }
  throw new Error(`No message with a link like ${String(pattern)}.`);
}

async function accessible(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations.map((one) => `${one.id}: ${one.nodes[0]?.html ?? ''}`)).toEqual([]);
}

test('a training by the method: refused, published, taken, changed and asked about again', async ({
  page,
}) => {
  const mark = String(Date.now()).slice(-7);
  const slug = `proba-metodologije-${mark}`;
  await page.goto(academy('/kursevi'));

  /* ------------------------------------------------ 1. written in the admin */

  const author = await findOne<{ id: number }>(page, 'authors', 'sort=id');
  const course = await make(page, 'courses?draft=true', {
    site: 'akademija',
    title: `Proba metodologije ${mark}`,
    slug,
    kind: 'kurs',
    audience: 'everyone',
    summary: 'Obuka koju pravi prijemni test.',
    format: 'self-paced',
    pricing: 'free',
    lessonOrder: 'free',
    documentKind: 'none',
    completion: { rule: 'combination', minScore: 80, needsLessons: true, needsTest: true },
    _status: 'draft',
  });
  const first = await make(page, 'objectives', {
    course,
    statement: 'razlikujete prihod od uplate',
  });
  const second = await make(page, 'objectives', {
    course,
    statement: 'proverite fakturu pre knjiženja',
    critical: true,
  });

  const bank: (Known & { id: number; use: string })[] = [];
  const ask = async (objective: number, use: string, at: number, extra: object = {}) => {
    const question = {
      course,
      objective,
      use,
      type: 'single' as const,
      points: 1,
      prompt: `${use} ${String(objective)}/${String(at)}: šta je tačno?`,
      options: [
        {
          text: `Tačan odgovor ${String(at)}`,
          correct: true,
          feedback: 'Tako je, jer je posao urađen.',
        },
        {
          text: `Pogrešan odgovor ${String(at)}`,
          correct: false,
          feedback: 'Nije, novac nije posao.',
        },
      ],
      _status: 'published',
      ...extra,
    };
    bank.push({ ...question, id: await make(page, 'questions', question) });
  };
  for (const objective of [first, second]) {
    for (const at of [1, 2]) await ask(objective, 'practice', at);
    for (const at of [1, 2, 3]) await ask(objective, 'exam', at);
    for (const at of [1, 2]) await ask(objective, 'followUp', at);
  }

  // One lesson of each kind. The first answer about each must be the layout
  // of its kind, filled in by the site and not by the editor.
  const law = await make(page, 'legalSources', {
    title: 'Izmišljeni propis za probu',
    article: 'član 1',
    url: 'https://example.com/propis',
  });
  const lessons: number[] = [];
  for (const [at, type] of (
    ['concept', 'procedure', 'regulatoryChange', 'decision'] as const
  ).entries()) {
    const id = await make(page, 'lessons?draft=true', {
      site: 'akademija',
      title: `Lekcija ${String(at + 1)} ${mark}`,
      slug: `${slug}-${String(at + 1)}`,
      course,
      order: at + 1,
      type,
      objective: at % 2 ? second : first,
      access: 'email',
      _status: 'draft',
    });
    const laid = await api<{ body?: { blockName?: string }[] }>(
      page,
      `/lessons/${String(id)}?draft=true&depth=0`,
    );
    expect(laid.body?.length, type).toBeGreaterThan(4);
    expect(laid.body?.every((one) => one.blockName)).toBe(true);
    lessons.push(id);
  }

  /* --------------------------------- 2. stopped while something is missing */

  const body = (text: string) => [
    { blockType: 'lessonText', body: said(text) },
    { blockType: 'lessonNote', tone: 'counterexample', body: said('Ovo nije isto.') },
    { blockType: 'lessonQuestions', count: 2 },
  ];
  await expect(
    change(page, 'lessons', lessons[2] ?? 0, { body: body('Novo pravilo.'), _status: 'published' }),
  ).rejects.toThrow(/izvor, datum od kada propis važi/);

  const unexplained = bank.find((one) => one.use === 'exam');
  await expect(
    change(page, 'questions', unexplained?.id ?? 0, {
      options: [
        { text: 'Tačan', correct: true, feedback: '' },
        { text: 'Netačan', correct: false, feedback: 'Nije.' },
      ],
      _status: 'published',
    }),
  ).rejects.toThrow(/prvi odgovor nema objašnjenje/);

  await expect(change(page, 'courses', course, { _status: 'published' })).rejects.toThrow(
    /još ne može da se objavi[\s\S]*šta polaznik posle obuke ume/,
  );

  // The same list stands on the training itself, each line a way to the place.
  await page.goto(academy(`/admin/collections/courses/${String(course)}`));
  const missing = page.getByRole('region', { name: 'Šta nedostaje do objavljivanja' });
  await expect(missing).toContainText('Do objavljivanja nedostaje', { timeout: 30_000 });
  await expect(missing.getByRole('link', { name: /ko odgovara za sadržaj/ })).toBeVisible();
  await picture(page, 'korak-2-spisak');
  await page.goto(academy('/kursevi'));

  /* ----------------------------------------- 3. published, taken, understood */

  for (const [at, id] of lessons.entries()) {
    await change(page, 'lessons', id, {
      body: body(`Tekst lekcije ${String(at + 1)}.`),
      ...(at === 2
        ? {
            legalSources: [law],
            effectiveFrom: '2027-01-01',
            verifiedOn: today(),
            reviewBy: addDays(today(), 180),
            verifiedBy: author?.id,
          }
        : {}),
      _status: 'published',
    });
  }
  const exam = await make(page, 'tests', {
    title: `Ispit ${mark}`,
    course,
    proctoring: '0',
    passMark: 80,
    attemptsAllowed: 2,
    drawCount: 6,
    showAnswers: true,
    _status: 'published',
  });
  await change(page, 'courses', course, {
    outcome: 'Posle ovoga umete da proverite fakturu i kažete kada je prihod nastao.',
    forWhom: 'Za probu.',
    notForWhom: 'Za posetioce.',
    reviewBy: addDays(today(), 180),
    responsible: author?.id,
    finalTest: exam,
    _status: 'published',
  });

  try {
    await page.goto(academy(`/kursevi/${slug}`));
    await expect(page.getByText('proverite fakturu pre knjiženja').first()).toBeVisible();
    await page.getByRole('button', { name: 'Prijavite se' }).first().click();
    await expect(page.getByRole('link', { name: 'Nastavite' })).toBeVisible();

    // Practice answers at once, and the page never had the answer in it.
    await page.goto(academy(`/kursevi/${slug}/${slug}-1`));
    await page
      .getByRole('group', { name: /^practice/ })
      .first()
      .waitFor();
    expect(await page.content()).not.toContain('Tako je, jer je posao urađen.');
    await page
      .getByRole('group', { name: /^practice/ })
      .first()
      .getByText(/^Pogrešan/)
      .click();
    await page.getByRole('button', { name: 'Proverite' }).first().click();
    await expect(page.getByText('Nije, novac nije posao.').first()).toBeVisible();
    await accessible(page);
    await picture(page, 'korak-3-vezba');

    await finishEveryLesson(page, slug);

    const onExam = bank.filter((one) => one.use === 'exam');
    const sit = async (right: (question: (typeof bank)[number]) => boolean) => {
      await page.goto(academy(`/ispit/${slug}`));
      await page.getByRole('button', { name: 'Počnite test' }).click();
      await page.getByRole('main').getByRole('group').first().waitFor();
      // Read again in the middle of it: the same questions, still no answers,
      // and nothing left over from the page that showed the last attempt.
      await page.reload();
      await page.getByRole('main').getByRole('group').first().waitFor();
      expect(await page.content()).not.toContain('Tako je, jer je posao urađen.');
      const good = await answerVisible(page, onExam.filter(right), 'right');
      const bad = await answerVisible(
        page,
        onExam.filter((one) => !right(one)),
        'wrong',
      );
      expect(good + bad).toBe(6);
      await page.getByRole('button', { name: 'Pošaljite odgovore' }).click();
      await expect(
        page.getByRole('heading', { name: 'Rezultat po onome što se proverava' }),
      ).toBeVisible({
        timeout: 20_000,
      });
    };
    const about = (objective: number) => (one: { prompt: string }) =>
      one.prompt.includes(` ${String(objective)}/`);

    await sit(about(first));
    await expect(page.getByText('Nije položeno').first()).toBeVisible();
    const weak = page.getByRole('listitem').filter({ hasText: 'proverite fakturu pre knjiženja' });
    await expect(weak.getByText('Za ponavljanje')).toBeVisible();
    await expect(weak.getByRole('link', { name: `Lekcija 2 ${mark}` })).toBeVisible();
    await expect(
      page.getByRole('listitem').filter({ hasText: 'razlikujete prihod od uplate' }).first(),
    ).toContainText('Savladano');
    await accessible(page);
    await picture(page, 'korak-3-rezultat');

    /* ----------------------------------- 4. a question is changed afterwards */

    const changed = onExam.find(about(first));
    const before = await findOne<{ id: number; score: number; asked: unknown }>(
      page,
      'testAttempts',
      `where[test][equals]=${String(exam)}&sort=-createdAt`,
    );
    await change(page, 'questions', changed?.id ?? 0, {
      prompt: 'Potpuno drugo pitanje, napisano kasnije',
      options: [
        { text: 'Tačan odgovor 1', correct: false, feedback: 'Više nije tačno.' },
        { text: 'Pogrešan odgovor 1', correct: true, feedback: 'Sada je ovo tačno.' },
      ],
      _status: 'published',
    });
    await page.goto(academy(`/ispit/${slug}`));
    await expect(page.getByText(String(changed?.prompt)).first()).toBeVisible();
    await expect(page.getByText('Potpuno drugo pitanje, napisano kasnije')).toHaveCount(0);
    await expect(page.getByText('50%').first()).toBeVisible();
    await picture(page, 'korak-4-stari-pokusaj');
    const after = await findOne<{ id: number; score: number; asked: unknown }>(
      page,
      'testAttempts',
      `where[id][equals]=${String(before?.id)}`,
    );
    expect(after?.score).toBe(before?.score);
    expect(after?.asked).toEqual(before?.asked);
    await change(page, 'questions', changed?.id ?? 0, {
      prompt: changed?.prompt,
      options: changed?.options,
      _status: 'published',
    });

    /* ------------------------------------------- 5. two days after the end */

    await sit(() => true);
    await expect(page.getByText('Položeno').first()).toBeVisible();
    await expect
      .poll(async () => {
        const row = await findOne<{ status?: string }>(
          page,
          'enrolments',
          `where[course][equals]=${String(course)}`,
        );
        return row?.status;
      })
      .toBe('completed');

    const clock = (day: number) => {
      execFileSync('npx', ['payload', 'run', 'scripts/academy/mail.ts'], {
        // Production, or Payload would push the schema instead of reading it.
        env: {
          ...process.env,
          NODE_ENV: 'production',
          ACADEMY_NOW: `${addDays(today(), day)}T12:00:00+01:00`,
        },
        stdio: 'pipe',
      });
    };
    clock(2);
    const link = new URL(mailed(mark, /\/ponavljanje\/[\w-]{20,}$/));

    // Somebody who is not signed in at all: the link is enough.
    const guest = await page
      .context()
      .browser()
      ?.newContext({
        viewport: { width: 390, height: 844 },
        storageState: { cookies: [], origins: [] },
      });
    if (!guest) throw new Error('No browser.');
    const phone = await guest.newPage();
    const here = academy(link.pathname);
    await phone.goto(here);
    await expect(phone.getByRole('heading', { name: 'Tri pitanja iz obuke' })).toBeVisible();
    await phone.getByRole('button', { name: 'Počnite' }).click();
    await phone.getByRole('main').getByRole('group').first().waitFor();
    expect(await phone.content()).not.toContain('Tako je, jer je posao urađen.');
    await expect(phone.getByRole('main').getByRole('group')).toHaveCount(3);
    await accessible(phone);
    await picture(phone, 'korak-5-pitanja');
    await answerVisible(
      phone,
      bank.filter((one) => one.use === 'followUp'),
      'right',
    );
    await phone.getByRole('button', { name: 'Pošaljite odgovore' }).click();
    await expect(phone.getByRole('heading', { name: 'Hvala. Evo objašnjenja.' })).toBeVisible();
    await picture(phone, 'korak-5-objasnjenja');

    // The link was good once.
    await guest.clearCookies();
    await phone.goto(here);
    await expect(phone.getByText('Ovaj link je već otvoren', { exact: false })).toBeVisible();

    // One click in the next message, and the third never goes out.
    clock(7);
    const stop = new URL(mailed(mark, /ponavljanje\/kraj\?t=/));
    await phone.goto(academy(`${stop.pathname}${stop.search}`));
    await expect(phone.getByRole('heading', { name: 'Nema više pitanja' })).toBeVisible();
    clock(30);
    const plan = await api<{ docs: { day: number; sentAt?: string; skipped?: string }[] }>(
      page,
      `/followUps?where[course][equals]=${String(course)}&sort=day&depth=0`,
    );
    expect(plan.docs.map((one) => [one.day, Boolean(one.sentAt), one.skipped ?? null])).toEqual([
      [2, true, null],
      [7, true, null],
      [30, false, 'Polaznik ih je isključio.'],
    ]);
    await guest.close();
  } finally {
    // Not left where the rest of the suite, or a visitor, would find it.
    await page.goto(academy('/kursevi'));
    await change(page, 'courses', course, { _status: 'draft' });
  }
});
