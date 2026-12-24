import { expect, test, type Page } from '@playwright/test';
import { haveAccount } from './sign-in';
import { direct, url } from './pages';

/**
 * One post, from a draft to what the search engines read of it: the sitemap,
 * the feed, the structured data and the picture. Then its address changes,
 * twice, and the old ones lead straight to where it is.
 */
const at = (path: string) => url({ site: 'www', path });

async function api(page: Page, method: string, path: string, body?: unknown) {
  return page.evaluate(
    async ([verb, where, sent]) => {
      const answer = await fetch(where as string, {
        method: verb as string,
        headers: { 'content-type': 'application/json' },
        ...(sent ? { body: JSON.stringify(sent) } : {}),
      });
      return { status: answer.status, body: (await answer.json()) as Record<string, unknown> };
    },
    [method, path, body] as const,
  );
}

const read = (page: Page, path: string) =>
  page.evaluate(async (where) => {
    const answer = await fetch(where, { redirect: 'follow', cache: 'no-store' });
    return { status: answer.status, url: answer.url, text: await answer.text() };
  }, path);

const words = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    format: '',
    indent: 0,
    direction: null,
    children: [
      {
        type: 'paragraph',
        version: 1,
        format: '',
        indent: 0,
        direction: null,
        textFormat: 0,
        children: [
          { type: 'text', version: 1, text, format: 0, mode: 'normal', style: '', detail: 0 },
        ],
      },
    ],
  },
});

test('a post goes out, is found, and keeps its readers when its address changes', async ({
  page,
  request,
}) => {
  test.skip(!haveAccount, 'needs the account from the seed');
  test.setTimeout(120_000);
  const name = `probna-objava-${String(Date.now())}`;
  await page.goto(at('/nalog'));

  const other = await api(page, 'GET', '/api/posts?limit=1&depth=0&where[author][exists]=true');
  const { author } = (other.body as { docs: { author: number }[] }).docs[0]!;
  const created = await api(page, 'POST', '/api/posts?draft=true&locale=sr', {
    site: 'www',
    title: 'Probna objava za pretraživače',
    author,
    slug: name,
    tldr: 'Prva rečenica. Druga rečenica. Treća rečenica.',
    body: words('Tekst probne objave.'),
    seo: { title: 'Probna objava · Konfirs', description: 'Opis probne objave.' },
    _status: 'draft',
  });
  expect(created.status, JSON.stringify(created.body)).toBe(201);
  const id = String((created.body as { doc: { id: number } }).doc.id);

  try {
    // A draft is nowhere.
    expect((await read(page, '/sitemap.xml')).text).not.toContain(name);
    expect((await read(page, '/feed.xml')).text).not.toContain(name);

    const out = await api(page, 'PATCH', `/api/posts/${id}?locale=sr`, { _status: 'published' });
    expect(out.status, JSON.stringify(out.body)).toBe(200);

    const map = (await read(page, '/sitemap.xml')).text;
    const entry = map.split('<url>').find((one) => one.includes(`/blog/${name}<`));
    expect(entry, 'in the sitemap at once').toBeTruthy();
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Belgrade' }).format();
    expect(entry).toContain(`<lastmod>${today}</lastmod>`);
    expect((await read(page, '/feed.xml')).text).toContain(`/blog/${name}`);
    expect((await read(page, '/blog')).text).toContain(`/blog/${name}`);

    await page.goto(at(`/blog/${name}`));
    await expect(page).toHaveTitle('Probna objava · Konfirs');
    const data = (await page.locator('script[type="application/ld+json"]').allTextContents())
      .flatMap((one) => JSON.parse(one) as Record<string, unknown>[])
      .find((one) => one['@type'] === 'Article');
    expect(data).toMatchObject({
      headline: 'Probna objava za pretraživače',
      inLanguage: 'sr-Latn-RS',
      publisher: { '@id': expect.stringMatching(/#firma$/) },
    });
    const picture = await page.locator('meta[property="og:image"]').getAttribute('content');
    const drawn = await page.evaluate(
      async (where) => {
        const answer = await fetch(where);
        return { type: answer.headers.get('content-type'), size: (await answer.blob()).size };
      },
      new URL(picture!).pathname + new URL(picture!).search,
    );
    expect(drawn.type).toBe('image/png');
    expect(drawn.size).toBeGreaterThan(5000);

    // The address changes twice; the first one still leads straight there.
    for (const slug of [`${name}-b`, `${name}-c`]) {
      expect((await api(page, 'PATCH', `/api/posts/${id}?locale=sr`, { slug })).status).toBe(200);
    }
    const old = direct({ site: 'www', path: `/blog/${name}` });
    const hop = await request.get(old.url, { headers: old.headers, maxRedirects: 0 });
    expect(hop.status()).toBe(308);
    expect(hop.headers().location).toMatch(new RegExp(`/blog/${name}-c$`));

    // Taken back, it is gone from the lists.
    await api(page, 'PATCH', `/api/posts/${id}?locale=sr`, { _status: 'draft' });
    expect((await read(page, '/sitemap.xml')).text).not.toContain(name);
    expect((await read(page, `/blog/${name}-c`)).status).toBe(404);
  } finally {
    await api(page, 'DELETE', `/api/posts/${id}`);
    const { body } = await api(
      page,
      'GET',
      `/api/redirects?where[from][like]=${name}&depth=0&limit=10`,
    );
    for (const row of (body as { docs?: { id: number }[] }).docs ?? []) {
      await api(page, 'DELETE', `/api/redirects/${String(row.id)}`);
    }
  }
});
