import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { PUBLIC_PAGES, url } from './pages';

/**
 * Nobody is turned away at the door.
 *
 * WCAG 2.1 A and AA, plus Deque's best-practice rules, on every address the
 * site answers at: both scripts, both languages, the forms, the members'
 * area and a 404. The rules are the ones a real audit would use, and the
 * suite is here rather than in a one-off script because a regression in
 * markup is exactly the sort of thing that comes back.
 */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

async function violations(page: Page): Promise<string[]> {
  const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return result.violations.map(
    (violation) =>
      `${violation.id} (${violation.impact ?? 'unknown'}) on ${String(violation.nodes.length)}: ${violation.help}\n    ${violation.nodes[0]?.html ?? ''}`,
  );
}

for (const address of PUBLIC_PAGES) {
  test(`${address.site}${address.path} has no accessibility violations`, async ({ page }) => {
    const response = await page.goto(url(address), { waitUntil: 'networkidle' });
    expect(response?.status(), 'the page answered').toBe(address.status ?? 200);
    expect(await violations(page)).toEqual([]);
  });
}
