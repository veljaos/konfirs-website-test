import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { MEMBER_PAGES, url } from './pages';
import { haveAccount } from './sign-in';

/**
 * The same sweep, behind the sign-in. The session is the one the setup
 * project saved, so these pages are read as the member reads them.
 */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');

async function violations(page: Page): Promise<string[]> {
  const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return result.violations.map(
    (violation) =>
      `${violation.id} (${violation.impact ?? 'unknown'}) on ${String(violation.nodes.length)}: ${violation.help}\n    ${violation.nodes[0]?.html ?? ''}`,
  );
}

// The same as the public pass: axe judges the final state, not a frame of
// an animation on its way there.
test.use({ reducedMotion: 'reduce' });

for (const address of MEMBER_PAGES) {
  test(`${address.path} has no accessibility violations`, async ({ page }) => {
    const response = await page.goto(url(address), { waitUntil: 'networkidle' });
    expect(response?.status(), 'the page answered').toBe(200);
    expect(await violations(page)).toEqual([]);
  });
}
