import { expect, test } from '@playwright/test';
import { url, type Address } from './pages';

/**
 * The short pages have their head in the middle, on a wide window and on a
 * phone, and the pages with a picture beside the text do not.
 */
const CENTRED: Address[] = [
  { site: 'www', path: '/pretraga' },
  { site: 'www', path: '/pretraga?q=pau%C5%A1al' },
  { site: 'www', path: '/blog' },
  { site: 'www', path: '/kalkulatori' },
  { site: 'www', path: '/kalkulatori/otpremnina' },
  { site: 'www', path: '/dokumenti' },
  { site: 'www', path: '/znanje' },
  { site: 'www', path: '/baza-znanja' },
  { site: 'insights', path: '/recnik' },
  { site: 'akademija', path: '/kursevi' },
  { site: 'www', path: '/sifarnici' },
  { site: 'www', path: '/kalendar-rokova' },
  { site: 'www', path: '/programi' },
  { site: 'www', path: '/bilten' },
  { site: 'www', path: '/kontakt' },
  { site: 'www', path: '/en/kontakt' },
  { site: 'akademija', path: '/provera' },
  { site: 'www', path: '/ove-strane-nema' },
];

const ASIDE: Address[] = [
  { site: 'www', path: '/' },
  { site: 'www', path: '/racunovodstvo' },
  { site: 'www', path: '/pravno/kolacici' },
];

for (const width of [1440, 390]) {
  test(`the short pages have their head in the middle at ${String(width)} px`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 900 });
    for (const address of CENTRED) {
      await page.goto(url(address));
      await page.locator('main h1').first().waitFor();
      const head = await page.evaluate(() => {
        const h1 = document.querySelector('main h1');
        if (!h1) return null;
        const range = document.createRange();
        range.selectNodeContents(h1);
        const box = range.getBoundingClientRect();
        // The last line of every centred paragraph, in words: none stands alone.
        const alone = [...document.querySelectorAll<HTMLElement>('main .centred p')]
          .filter((one) => !one.closest('[role="status"], .flex-wrap'))
          .filter((one) => {
            const text = one.textContent.trim();
            const words = text.split(/\s+/);
            const node = document.createTreeWalker(one, NodeFilter.SHOW_TEXT);
            const last = (() => {
              let found: Node | null = null;
              while (node.nextNode())
                if (node.currentNode.textContent?.trim()) found = node.currentNode;
              return found as Text | null;
            })();
            if (!last || words.length < 5) return false;
            const end = last.data.trimEnd().length;
            const start = last.data.slice(0, end).lastIndexOf(' ');
            if (start < 1) return false;
            const at = (from: number, to: number): number => {
              const piece = document.createRange();
              piece.setStart(last, from);
              piece.setEnd(last, to);
              return piece.getBoundingClientRect().bottom;
            };
            return at(start + 1, end) - at(start - 1, start) > 4;
          })
          .map((one) => one.textContent);
        return {
          middle: (box.left + box.right) / 2,
          window: document.documentElement.clientWidth / 2,
          alone,
        };
      });
      expect(head, address.path).not.toBeNull();
      expect(Math.abs((head?.middle ?? 0) - (head?.window ?? 999)), address.path).toBeLessThan(3);
      expect(head?.alone, `${address.path}: one word alone on the last line`).toEqual([]);
    }
  });
}

test('a page with a picture beside the text keeps its text at the side', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const address of ASIDE) {
    await page.goto(url(address));
    const align = await page
      .locator('main h1')
      .first()
      .evaluate((one) => getComputedStyle(one).textAlign);
    expect(align, address.path).toBe('start');
  }
});
