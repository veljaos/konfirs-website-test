import { expect, test, type APIRequestContext } from '@playwright/test';
import { direct } from './pages';
import { SITES } from './walk';

/** What a search engine reads: the answer codes, the heads, the sitemaps and the feeds. */

async function get(request: APIRequestContext, site: string, path: string) {
  const asked = direct({ site, path });
  return request.get(asked.url, { headers: asked.headers, maxRedirects: 0 });
}

const NOWHERE = 'ova-adresa-ne-postoji';
const PREFIXES: Record<string, string[]> = {
  www: [
    '',
    'blog',
    'blog/kategorija',
    'blog/serija',
    'dokumenti',
    'baza-znanja',
    'kalkulatori',
    'knjigovodstvo-za',
    'sifarnici',
    'programi',
    'konsalting',
    'pravno',
    'status',
    'nalog',
  ],
  liro: ['', 'blog', 'poredjenje', 'za-knjigovodje', 'status'],
  insights: ['', 'blog', 'blog/serija', 'recnik'],
  intelligence: ['', 'blog', 'studije'],
  akademija: ['', 'blog', 'kursevi', 'kursevi/citanje-bilansa-za-vlasnike', 'provera', 'kupovina'],
};

test('an address that does not exist answers 404, under every prefix of every host', async ({
  request,
}) => {
  const wrong: string[] = [];
  for (const [site, prefixes] of Object.entries(PREFIXES)) {
    for (const prefix of prefixes) {
      for (const language of ['', '/en']) {
        const path = `${language}${prefix ? `/${prefix}` : ''}/${NOWHERE}`;
        const { status } = { status: (await get(request, site, path)).status() };
        // What is only in Serbian is asked for there first.
        if (status !== 404 && !(language && status === 308)) wrong.push(`${status} ${site}${path}`);
      }
    }
  }
  expect(wrong).toEqual([]);
});

interface Head {
  title: string;
  description: string;
  canonical: string;
  versions: string[];
  robots: string;
}

const decoded = (value = '') =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');

function headOf(html: string): Head {
  return {
    title: decoded(/<title>([^<]*)/.exec(html)?.[1]),
    description: decoded(/<meta name="description" content="([^"]*)/.exec(html)?.[1]),
    canonical: decoded(/<link rel="canonical" href="([^"]*)/.exec(html)?.[1]),
    robots: /<meta name="robots" content="([^"]*)/.exec(html)?.[1] ?? '',
    versions: [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)]
      .map((one) => `${one[1]!} ${decoded(one[2])}`)
      .sort(),
  };
}

test('every page in the sitemaps says one thing in its head and in the sitemap', async ({
  request,
}) => {
  test.setTimeout(240_000);
  const wrong: string[] = [];
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  for (const site of SITES) {
    const xml = await (await get(request, site, '/sitemap.xml')).text();
    const entries = xml.split('<url>').slice(1);
    expect(entries.length).toBeGreaterThan(5);
    const queue = [...entries];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let entry = queue.shift(); entry; entry = queue.shift()) {
          const loc = decoded(/<loc>([^<]+)/.exec(entry)![1]);
          const listed = [...entry.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)]
            .map((one) => `${one[1]!} ${decoded(one[2])}`)
            .sort();
          const { pathname, search } = new URL(loc);
          const answer = await get(request, site, `${pathname}${search}`);
          const head = headOf(await answer.text());
          const say = (what: string) => wrong.push(`${loc}: ${what}`);

          if (answer.status() !== 200) say(String(answer.status()));
          if (head.canonical.replace(/\/$/, '') !== loc.replace(/\/$/, '')) {
            say(`canonical ${head.canonical}`);
          }
          const bare = (all: string[]) => all.map((one) => one.replace(/\/$/, '')).join('\n');
          if (bare(head.versions) !== bare(listed)) say('other versions than the sitemap');
          if (!listed.some((one) => one.endsWith(` ${loc}`))) say('does not list itself');
          if (!head.robots.includes('max-image-preview:large')) say(`robots ${head.robots}`);

          if (head.title.length > 60) say(`title of ${String(head.title.length)}`);
          if (/\?pismo=cir/.test(search) && !/[Ѐ-ӿ]/.test(head.title + head.description)) {
            say('Latin head on a Cyrillic page');
          }
          if (/Konfirs.*·.*Konfirs(?! )/.test(head.title)) say(`name twice: ${head.title}`);
          for (const [seen, value] of [
            [titles, head.title],
            [descriptions, head.description],
          ] as const) {
            if (seen.has(value)) say(`the same words as ${seen.get(value)!}`);
            seen.set(value, loc);
          }
        }
      }),
    );
  }
  expect(wrong).toEqual([]);
});

test('each host has its own symbol, and a feed of its blog', async ({ request }) => {
  for (const site of SITES) {
    for (const file of ['/favicon.ico', '/apple-touch-icon.png', '/manifest.webmanifest']) {
      expect((await get(request, site, file)).status(), `${site}${file}`).toBe(200);
    }
    const feed = await get(request, site, '/feed.xml');
    expect(feed.status(), site).toBe(200);
    expect(feed.headers()['content-type']).toContain('application/rss+xml');
  }
  const blog = await (await get(request, 'www', '/blog')).text();
  expect(blog).toContain('/feed.xml');
  expect((await get(request, 'www', '/blog/rss.xml')).status()).toBe(308);
});

test('until the site is opened, every answer keeps the search engines out', async ({ request }) => {
  test.skip(process.env.KONFIRS_INDEXABLE === 'true', 'this site is open');
  for (const site of SITES) {
    for (const path of ['/', '/sitemap.xml', '/feed.xml', '/favicon.ico', `/${NOWHERE}`]) {
      const answer = await get(request, site, path);
      expect(answer.headers()['x-robots-tag'], `${site}${path}`).toBe('noindex, nofollow');
    }
    // Closed to the lists and open to reading: a page nobody may read is a
    // page whose noindex nobody sees.
    const robots = await (await get(request, site, '/robots.txt')).text();
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  }
});
