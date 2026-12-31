import type { Page } from '@playwright/test';
import type { SampleQuestion } from '../scripts/seed/academy-bank';
import { url } from './pages';

/**
 * What the three Akademija paths share.
 *
 * The admin steps go through Payload's REST API rather than its screens: the
 * learner's journey is what these tests are about, and "Veljko ticks a box"
 * is one call, not six clicks through a CMS that has its own tests.
 */

export const FREE_SLUG = 'citanje-bilansa-za-vlasnike';
export const PAID_SLUG = 'poreski-postupak-u-praksi';

export function academy(path: string): string {
  return url({ site: 'akademija', path });
}

/**
 * A Payload REST call with the signed-in session, as an administrator.
 *
 * It is made from inside the page rather than from Node, for two reasons:
 * Node does not resolve `*.konfirs.localhost`, and the session cookie belongs
 * to that name. So the page has to be on an Akademija address when it is
 * called, which every one of these tests is.
 */
export async function api<T = unknown>(
  page: Page,
  path: string,
  init?: { method?: string; data?: unknown },
): Promise<T> {
  const origin = new URL(page.url()).origin;
  if (!origin.includes('akademija')) {
    throw new Error(`api() was called while the page was on ${origin}.`);
  }

  const result = await page.evaluate(
    async ({ url, method, body }) => {
      const response = await fetch(url, {
        method,
        headers: { 'content-type': 'application/json' },
        ...(body === null ? {} : { body }),
      });
      return { status: response.status, text: await response.text() };
    },
    {
      url: `/api${path}`,
      method: init?.method ?? 'GET',
      body: init?.data === undefined ? null : JSON.stringify(init.data),
    },
  );

  if (result.status >= 400) {
    throw new Error(
      `${init?.method ?? 'GET'} ${path} answered ${String(result.status)}: ${result.text.slice(0, 300)}`,
    );
  }
  return JSON.parse(result.text) as T;
}

interface Found<T> {
  docs: T[];
}

export async function findOne<T>(
  page: Page,
  collection: string,
  query: string,
): Promise<T | undefined> {
  const found = await api<Found<T>>(page, `/${collection}?${query}&limit=1&depth=0`);
  return found.docs[0];
}

/**
 * Click through a training's lessons, marking each one finished.
 *
 * A lesson already marked has no button, which happens when the suite is run
 * twice against the same database. That is not a pass by itself, so the
 * caller checks the enrolment's own progress afterwards.
 */
export async function finishEveryLesson(page: Page, slug: string): Promise<void> {
  await page.goto(academy(`/kursevi/${slug}`));
  const links = await page
    .locator(`a[href*="/kursevi/${slug}/"]`)
    .evaluateAll((nodes) => [
      ...new Set(nodes.map((node) => (node as HTMLAnchorElement).pathname)),
    ]);

  if (links.length === 0) throw new Error(`No lesson links on the page of ${slug}.`);

  for (const path of links) {
    await page.goto(academy(path));
    // The bar first, and visible rather than merely attached.
    //
    // The lesson page streams, and the bar is the last thing in it. React
    // puts streamed content into the document inside a `display: none`
    // holder and swaps it in afterwards, so there is a moment when the bar
    // is in the DOM, its button is in the DOM, and neither is in the
    // accessibility tree: `getByRole` finds nothing and the run walks
    // through three lessons marking none.
    await page.locator('[data-lesson-bar]').first().waitFor({ state: 'visible' });
    const mark = page.getByRole('button', { name: 'Označite kao završeno' });
    if (await mark.count()) {
      // Wait for the server's answer, not for the word on the button.
      //
      // The tick is optimistic: it appears before the save has left. Waiting
      // for "Završeno" therefore waited for nothing, and the next `goto`
      // could tear the page down with the request still in the air, which is
      // exactly how a run finished every lesson with progress at zero.
      const saved = page.waitForResponse(
        (response) =>
          response.url().includes('/api/akademija/napredak') &&
          response.request().method() === 'POST',
      );
      await mark.first().click();
      const answer = await saved;
      if (!answer.ok()) throw new Error(`Marking ${path} answered ${String(answer.status())}.`);
    }
  }
}

/** What the enrolment itself says, which is the only honest answer. */
export async function progressOf(page: Page, slug: string): Promise<number> {
  const course = await findOne<{ id: number }>(page, 'courses', `where[slug][equals]=${slug}`);
  const enrolment = await findOne<{ progress?: number }>(
    page,
    'enrolments',
    `where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  return Number(enrolment?.progress ?? 0);
}

/**
 * A POST to one of the application's own routes, from inside the page, with
 * its status: for the routes the watched runner itself calls, where what is
 * being checked is the answer rather than a screen.
 */
export async function post(
  page: Page,
  path: string,
  data: unknown,
): Promise<{ status: number; body: unknown }> {
  const origin = new URL(page.url()).origin;
  if (!origin.includes('akademija')) {
    throw new Error(`post() was called while the page was on ${origin}.`);
  }
  return page.evaluate(
    async ({ url, body }) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
      });
      const text = await response.text();
      let parsed: unknown = text;
      try {
        parsed = JSON.parse(text);
      } catch {
        // Not JSON: the text itself is the answer worth seeing.
      }
      return { status: response.status, body: parsed };
    },
    { url: path, body: JSON.stringify(data) },
  );
}

/** A question as the bank has it, which is all that is needed to answer it. */
export type Known = Pick<
  SampleQuestion,
  'type' | 'prompt' | 'options' | 'answerNumber' | 'accepted' | 'items' | 'pairs'
>;

/**
 * Answer whatever is on the screen from the bank, right or wrong.
 *
 * Questions are drawn and shuffled for every attempt, so each is found by its
 * own words and answered through the controls a person uses.
 */
export async function answerVisible(
  page: Page,
  bank: readonly Known[],
  how: 'right' | 'wrong',
): Promise<number> {
  let answered = 0;
  for (const question of bank) {
    if (question.type === 'number' || question.type === 'text') {
      const field = page.getByLabel(question.prompt, { exact: true });
      if (!(await field.count())) continue;
      const right =
        question.type === 'number'
          ? Number(question.answerNumber).toLocaleString('sr-Latn-RS')
          : (question.accepted?.[0]?.text ?? '');
      await field.fill(how === 'right' ? right : question.type === 'number' ? '1' : 'ne znam');
      answered += 1;
      continue;
    }

    const group = page.getByRole('group', { name: question.prompt, exact: true });
    if (!(await group.count())) continue;
    answered += 1;
    if (question.type === 'single' || question.type === 'multiple') {
      const options = question.options ?? [];
      const wanted =
        how === 'right'
          ? options.filter((one) => one.correct)
          : options.filter((one) => !one.correct).slice(0, 1);
      for (const option of wanted) {
        await group.locator('label').filter({ hasText: option.text }).first().click();
      }
    } else if (question.type === 'order') {
      const steps = (question.items ?? []).map((one) => one.text);
      const target = how === 'right' ? steps : [...steps].reverse();
      for (const [at, text] of target.entries()) {
        for (let guard = 0; guard < steps.length; guard += 1) {
          const lines = await group.locator('li').allInnerTexts();
          const now = lines.findIndex((line) => line.includes(text));
          if (now === at) break;
          await group.locator('li').nth(now).getByRole('button').first().click();
        }
      }
    } else {
      const sides = [...new Set((question.pairs ?? []).map((one) => one.right))];
      for (const { left, right } of question.pairs ?? []) {
        const label = how === 'right' ? right : (sides.find((one) => one !== right) ?? right);
        await group.getByLabel(left, { exact: true }).selectOption({ label });
      }
    }
  }
  return answered;
}
