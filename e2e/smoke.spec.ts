import { expect, test } from '@playwright/test';
import { PUBLIC_PAGES, direct, url } from './pages';

/**
 * The checks that are not about markup: that each host answers as itself,
 * that a host refuses a route it does not serve, that search finds
 * something, that the crawler files name the right host, and that nothing
 * anywhere offers a telephone number.
 */

test('every public address answers', async ({ request }) => {
  test.setTimeout(300_000);
  const bad: string[] = [];
  for (const address of PUBLIC_PAGES) {
    const asked = direct(address);
    const response = await request.get(asked.url, { headers: asked.headers, maxRedirects: 5 });
    const expected = address.status ?? 200;
    if (response.status() !== expected) {
      bad.push(`${address.site}${address.path} answered ${String(response.status())}`);
    }
  }
  expect(bad).toEqual([]);
});

test('a host refuses a route it does not serve', async ({ request }) => {
  // The glossary is read on insights and nowhere else.
  const onWww = direct({ site: 'www', path: '/recnik' });
  const onInsights = direct({ site: 'insights', path: '/recnik' });
  expect((await request.get(onWww.url, { headers: onWww.headers })).status()).toBe(404);
  expect((await request.get(onInsights.url, { headers: onInsights.headers })).status()).toBe(200);
});

test('each host names itself in its own crawler files', async ({ request }) => {
  // The origin in these files comes from configuration, not from the test,
  // so the check is that the two files agree with each other and that the
  // members' area is closed in both — not what the domain happens to be.
  const named = new Set<string>();

  for (const site of ['www', 'liro', 'insights'] as const) {
    const askRobots = direct({ site, path: '/robots.txt' });
    const robots = await request.get(askRobots.url, { headers: askRobots.headers });
    expect(robots.status()).toBe(200);
    const body = await robots.text();
    expect(body).toContain('Disallow: /nalog');

    const sitemapLine = /^Sitemap: (\S+)$/m.exec(body);
    expect(sitemapLine, `${site} names no sitemap`).not.toBeNull();
    const origin = new URL(sitemapLine![1]!).origin;
    expect(sitemapLine![1]).toBe(`${origin}/sitemap.xml`);
    named.add(origin);

    const askSitemap = direct({ site, path: '/sitemap.xml' });
    const sitemap = await request.get(askSitemap.url, { headers: askSitemap.headers });
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain('<urlset');
    expect(xml).not.toContain('/nalog');
    // The addresses inside it belong to the host that named it.
    const first = /<loc>([^<]+)<\/loc>/.exec(xml);
    expect(first, `${site} has an empty sitemap`).not.toBeNull();
    expect(new URL(first![1]!).origin).toBe([...named].at(-1));
  }

  // Three hosts, three different origins: no host is advertising another's.
  expect(named.size).toBe(3);
});

test('search finds a published term and says so in words', async ({ page }) => {
  await page.goto(url({ site: 'insights', path: '/pretraga?q=bilans' }));
  await expect(page.getByRole('link', { name: /bilans/i }).first()).toBeVisible();

  // What nobody has written about is said plainly, on every host, and the
  // question goes along to the questionnaire.
  await page.goto(url({ site: 'insights', path: '/pretraga?q=zzzqqq' }));
  await expect(page.getByText('Nemamo tekst baš o tome.')).toBeVisible();
  // Read and not followed: a production build links to the real host, which
  // is not the one this suite is walking.
  const link = page.getByRole('link', { name: 'Pošaljite pitanje' });
  await expect(link).toHaveAttribute('href', /\/upitnik\?pitanje=zzzqqq$/);
  await page.goto(url({ site: 'www', path: '/upitnik?pitanje=zzzqqq' }));
  await expect(page.locator('textarea[name="oneSentence"]')).toHaveValue('zzzqqq');
});

/**
 * A synonym written with a stop word in it still finds the page.
 *
 * Round 9's defect in one query: "Trgovina na internetu" holds "na", which
 * is taken out of every document and every query, and the phrase it was
 * looked up by kept it, so "web shop" found nothing at all.
 */
test('a synonym with a stop word in it finds the page', async ({ page }) => {
  for (const query of ['web shop', 'online prodavnica']) {
    await page.goto(url({ site: 'www', path: `/pretraga?q=${encodeURIComponent(query)}` }));
    await expect(
      page.getByRole('link', { name: /trgovina na internetu/i }).first(),
      query,
    ).toBeVisible();
  }
});

test('the Cyrillic switch changes the script and the language attribute', async ({ page }) => {
  await page.goto(url({ site: 'www', path: '/?pismo=cir' }));
  await expect(page.locator('html')).toHaveAttribute('lang', 'sr-Cyrl-RS');
  await expect(page.locator('body')).toContainText(/[Ѐ-ӿ]/);
});

test('nowhere on the site is there a telephone number', async ({ page }) => {
  // The decision is in the brief and it is absolute: contact is written.
  test.setTimeout(180_000);
  for (const address of PUBLIC_PAGES.filter((candidate) => !candidate.status)) {
    await page.goto(url(address));
    expect(await page.locator('a[href^="tel:"]').count(), `tel: link on ${address.path}`).toBe(0);
    const text = await page.locator('body').innerText();
    expect(text, `a phone number on ${address.path}`).not.toMatch(/\+381[\s\-0-9]{6,}/);
  }
});

test('a page with no English goes to the language it is written in', async ({ page }) => {
  // Payload falls back field by field, so an untranslated page answers in
  // English with Serbian words in it: one page at two addresses, and the
  // language switch does not even offer the second. The address takes the
  // reader to the language the page is really written in.
  await page.goto(url({ site: 'www', path: '/en/za-preduzetnike' }));
  await expect(page).toHaveURL(url({ site: 'www', path: '/za-preduzetnike' }));

  // And a page that does have English stays where it was asked for.
  await page.goto(url({ site: 'www', path: '/en' }));
  await expect(page).toHaveURL(url({ site: 'www', path: '/en' }));
});

test('the Akademija home is the written page, and the catalogue is at its own address', async ({
  page,
}) => {
  await page.goto(url({ site: 'akademija', path: '/' }));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/dokumentom/i);
  await expect(page.locator('body')).not.toContainText(/uskoro/i);

  await page.goto(url({ site: 'akademija', path: '/kursevi' }));
  // The catalogue's own heading, not the site's name: round 7b.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Obuke, seminari i kursevi/i);
});

/**
 * No page shows the name of a translation instead of the translation.
 *
 * next-intl answers a call for a message that needs values, made without
 * them, with the key itself. The course page did exactly that and printed
 * `academy.priceWithVat` where the price with VAT belongs. Nothing in the
 * type system catches it, and nothing in the rendering fails, so this does:
 * every public page is read as a visitor reads it, and any word shaped like
 * one of our own message keys is a failure.
 */
test('no public page prints a message key', async ({ page }) => {
  test.setTimeout(180_000);
  const namespaces = Object.keys(
    (await import('../messages/sr.json', { with: { type: 'json' } })).default,
  );
  const shaped = new RegExp(`\\b(?:${namespaces.join('|')})(?:\\.[A-Za-z][A-Za-z0-9]*)+\\b`, 'g');

  const bad: string[] = [];
  for (const address of PUBLIC_PAGES) {
    if ((address.status ?? 200) !== 200) continue;
    await page.goto(url(address), { waitUntil: 'domcontentloaded' });
    const text = await page.locator('body').innerText();
    const found = text.match(shaped);
    if (found) bad.push(`${address.site}${address.path}: ${[...new Set(found)].join(', ')}`);
  }
  expect(bad).toEqual([]);
});

/**
 * Every date a visitor reads is `DD.MM.YYYY.`
 *
 * Veljko's decision in round 7b: one shape, on every site, in every e-mail
 * and in every document the site formats. There used to be three shapes in
 * the code and the spaced one, `19. 12. 2026.`, kept turning up on pages
 * nobody had looked at. One formatter writes them all now, and this reads
 * the rendered pages to prove nothing writes its own.
 */
test('no public page prints a date the old way', async ({ page }) => {
  test.setTimeout(180_000);
  // A day and a month, each with its own full stop and a space between
  // them: `7. 12. 2026.` and `07. 12. 2026.`, which is what we retired.
  const spaced = /\b\d{1,2}\.\s+\d{1,2}\.\s+\d{4}\b/g;
  // A month written out in Serbian, with the day before it.
  const words =
    /\b\d{1,2}\.\s+(januar|februar|mart|april|maj|jun|jul|avgust|septembar|oktobar|novembar|decembar)/gi;

  const bad: string[] = [];
  for (const address of PUBLIC_PAGES) {
    if ((address.status ?? 200) !== 200) continue;
    await page.goto(url(address), { waitUntil: 'domcontentloaded' });
    const text = await page.locator('body').innerText();
    const found = [...(text.match(spaced) ?? []), ...(text.match(words) ?? [])];
    if (found.length) bad.push(`${address.site}${address.path}: ${[...new Set(found)].join(', ')}`);
  }
  expect(bad).toEqual([]);
});

/**
 * Nothing in the header is cut off on a phone.
 *
 * At 390 px the Akademija's lockup ended as "KONFIRS Ak…" and Liro's as
 * "Liro Business Ap…", because the language control spelled the language
 * out beside them. A name that is cut in half is worse than a name that is
 * not there. This measures what is drawn rather than trusting the CSS: an
 * element whose content is wider than the box it is in is clipped.
 */
test('no header text is clipped at 360 or at 390', async ({ page }) => {
  test.setTimeout(180_000);
  const bad: string[] = [];
  for (const site of ['www', 'liro', 'insights', 'intelligence', 'akademija']) {
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(url({ site, path: '/' }), { waitUntil: 'domcontentloaded' });
      const clipped = await page.evaluate(() => {
        const header = document.querySelector('header');
        if (!header) return ['no header'];
        const found: string[] = [];
        for (const node of header.querySelectorAll<HTMLElement>('*')) {
          const text = node.textContent?.trim() ?? '';
          if (!text || node.children.length > 0) continue;
          // What is there only for a screen reader is a one-pixel box on
          // purpose, so its content is always wider than it is. It is not
          // clipped: it is not drawn.
          const style = getComputedStyle(node);
          if (style.position === 'absolute' && node.clientWidth <= 1) continue;
          if (node.scrollWidth > node.clientWidth + 1) found.push(text.slice(0, 40));
        }
        return found;
      });
      if (clipped.length) bad.push(`${site} at ${String(width)}: ${clipped.join(' | ')}`);
    }
  }
  expect(bad).toEqual([]);
});

/**
 * Nothing in the header sits on top of anything else on a laptop.
 *
 * Round 8 found the Intelligence navigation running under the site
 * switcher at 1440: "Cena" ended where the icon began. Nothing caught it,
 * because a flex item with `min-w-0` shrinks its box and lets the content
 * hang out of it, so the page is valid and the drawing is wrong. This
 * measures what is drawn: every clickable thing in the header, pairwise,
 * at the three widths a laptop actually is.
 *
 * It also asks for a real gap between the last navigation link and the
 * first control beside it, because touching is not overlapping and still
 * reads as a mistake.
 */
test('nothing in the header overlaps at 1024, 1280 or 1440', async ({ page }) => {
  test.setTimeout(180_000);
  const bad: string[] = [];
  for (const site of ['www', 'liro', 'insights', 'intelligence', 'akademija']) {
    for (const width of [1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url({ site, path: '/' }), { waitUntil: 'domcontentloaded' });
      const found = await page.evaluate(() => {
        const header = document.querySelector('header');
        if (!header) return ['no header'];

        /*
         * What a reader can actually see.
         *
         * The site switcher and the language menu keep their lists in the
         * document while closed, stacked on top of each other under the
         * control that opens them. They are not drawn, and a measurement
         * that counts them reports six overlaps on every host and means
         * nothing. So: visible by the browser's own definition, and not
         * inside a menu or a dialog.
         */
        const inAPanel = (node: HTMLElement) => {
          for (let at: HTMLElement | null = node; at && at !== header; at = at.parentElement) {
            const role = at.getAttribute('role');
            if (role === 'menu' || role === 'dialog' || role === 'listbox') return true;
            if (at.getAttribute('aria-hidden') === 'true') return true;
            if (at.hasAttribute('popover')) return true;
          }
          return false;
        };

        const boxes = [...header.querySelectorAll<HTMLElement>('a, button')]
          .filter((node) => !inAPanel(node))
          .filter((node) =>
            node.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
              contentVisibilityAuto: true,
            }),
          )
          .map((node) => ({ node, box: node.getBoundingClientRect() }))
          .filter((one) => one.box.width > 1 && one.box.height > 1);

        const problems: string[] = [];
        for (let i = 0; i < boxes.length; i += 1) {
          for (let j = i + 1; j < boxes.length; j += 1) {
            const one = boxes[i];
            const two = boxes[j];
            if (!one || !two) continue;
            // One inside the other is not an overlap: a button wrapping a
            // link is one control drawn twice.
            if (one.node.contains(two.node) || two.node.contains(one.node)) continue;
            const across = one.box.left < two.box.right && two.box.left < one.box.right;
            const down = one.box.top < two.box.bottom && two.box.top < one.box.bottom;
            if (across && down) {
              const name = (node: HTMLElement) =>
                (node.textContent?.trim() || node.getAttribute('aria-label') || 'bez teksta').slice(
                  0,
                  28,
                );
              problems.push(`${name(one.node)} × ${name(two.node)}`);
            }
          }
        }

        // And a gap worth seeing between the links and the controls.
        const last = header.querySelector('nav ul')?.lastElementChild;
        const controls = header.querySelector('nav')?.nextElementSibling?.firstElementChild;
        if (last && controls) {
          const gap = controls.getBoundingClientRect().left - last.getBoundingClientRect().right;
          if (gap < 8) problems.push(`razmak do kontrola je ${String(Math.round(gap))} px`);
        }
        return problems;
      });
      if (found.length) bad.push(`${site} at ${String(width)}: ${found.join(' | ')}`);
    }
  }
  expect(bad).toEqual([]);
});

/**
 * The address bar says nothing until the reader says something.
 *
 * Round 8 found `/osnivanje-firme` turning into
 * `?form=doo&month=1&fee=12.000&activity=…` as it finished loading, and the
 * Liro pricing page into `?paket=regular&korisnika=2`. Those are the
 * defaults, written into the bar as if somebody had chosen them. A reader
 * who copies the address then shares a page that looks configured and is
 * not.
 *
 * The second half is the other side of the same rule: once something is
 * chosen, it does go into the address, because that is how a result is
 * sent to somebody.
 */
test('a page with inputs leaves the address alone until one is changed', async ({ page }) => {
  for (const [site, path] of [
    ['www', '/osnivanje-firme'],
    ['liro', '/cenovnik'],
    ['www', '/kalkulatori/neto-bruto'],
  ] as const) {
    await page.goto(url({ site, path }), { waitUntil: 'networkidle' });
    expect(new URL(page.url()).search, `${site}${path}`).toBe('');
  }
});

test('a choice does reach the address', async ({ page }) => {
  await page.goto(url({ site: 'www', path: '/kalkulatori/neto-bruto' }), {
    waitUntil: 'networkidle',
  });
  await page.getByRole('textbox').first().fill('123.456');
  await expect
    .poll(async () => {
      await page.waitForTimeout(150);
      return new URL(page.url()).search;
    })
    .not.toBe('');
});

test('late interest adds up, period by period', async ({ page }) => {
  const query = '?due=2023-12-15&paid=2024-07-15&amount=250.000';
  await page.goto(url({ site: 'www', path: `/kalkulatori/zatezna-kamata${query}` }), {
    waitUntil: 'networkidle',
  });
  const table = page.getByTestId('interest-periods');
  await expect(table.locator('tbody tr')).toHaveCount(4);
  await expect(table.locator('tfoot')).toContainText('21.039,17');
  await expect(page.getByText('Parametri još nisu potvrđeni')).toBeVisible();

  // Before the first rate we hold there is a sentence and no number.
  await page.getByLabel('Rok za plaćanje').fill('2019-05-01');
  await expect(page.getByText('11.12.2020. ili kasnije')).toBeVisible();
  await expect(table).toHaveCount(0);
});

test('severance is the legal minimum, for both ways a job ends', async ({ page }) => {
  await page.goto(url({ site: 'www', path: '/kalkulatori/otpremnina?years=7' }), {
    waitUntil: 'networkidle',
  });
  await expect(page.getByText('Zakonski minimum', { exact: true })).toBeVisible();
  await expect(page.getByText('280.000,00', { exact: false }).first()).toBeVisible();
  await page.getByText('Odlazak u penziju', { exact: true }).click();
  await expect(page.getByText('329.492,00', { exact: false }).first()).toBeVisible();
  await expect(page.getByLabel('Pune godine kod ovog poslodavca')).toHaveCount(0);
});
