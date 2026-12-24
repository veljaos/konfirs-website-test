import { expect, test, type APIRequestContext } from '@playwright/test';
import { direct } from './pages';

/**
 * Every link on the site leads somewhere.
 *
 * Round 8's crawl found four addresses that answered 404, and every one of
 * them was a correct link to a page that is not published: the footer
 * pointed at Opšta pravila poslovanja and at the guide for foreigners on
 * every page of every host, a term pointed at one that is still a draft,
 * and a button on O nama pointed at a page only Intelligence has. Nothing
 * in the suite could have caught them, because each page answered on its
 * own and only the links between them were wrong.
 *
 * So this walks the site the way a reader does. From each host's home page
 * it follows every internal link it finds, to a bounded depth, and asks
 * what each address answers. A redirect is fine, and so is a page that asks
 * for a sign-in; a 404 is not.
 *
 * It needs a production build. Against the dev server the first visit to
 * each route compiles it, which turns a crawl of a hundred addresses into
 * a timeout and says nothing about the links.
 */

const SITES = ['www', 'liro', 'insights', 'intelligence', 'akademija'] as const;

/** How far from a home page to walk. Three hops reaches every section. */
const DEPTH = 3;

/** The most addresses to ask for per host, so a cycle cannot run forever. */
const BUDGET = 120;

/**
 * Addresses that answer 404 on purpose, or that are not a page.
 *
 * `/nalog/...` belongs to a signed-in reader, and the crawl is not signed
 * in; it redirects rather than 404s, which the check allows, and it is here
 * so the crawl does not spend its budget on a sign-in form.
 */
const SKIP = [/^\/nalog(\/|$)/, /^\/api\//, /^\/admin(\/|$)/, /\.(xml|json|txt|ico|pdf|zip)$/];

interface Found {
  path: string;
  from: string;
}

/**
 * Ask for one address, following redirects by hand.
 *
 * By hand, because the crawl talks to 127.0.0.1 and names the host in a
 * header: Node does not resolve `*.konfirs.localhost` the way a browser
 * does. A redirect's Location is an absolute address on 127.0.0.1, and
 * letting the client follow it drops the header, so every redirect landed
 * on the main host. `/en/moduli` on Liro redirects to `/moduli`, which is
 * right, and the crawl read it as a 404 on konfirs.com, which is not.
 */
async function ask(
  request: APIRequestContext,
  site: string,
  path: string,
): Promise<{ status: number; type: string; body: string; at: string }> {
  let at = path;
  for (let hop = 0; hop < 5; hop += 1) {
    const asked = direct({ site, path: at });
    const response = await request.get(asked.url, { headers: asked.headers, maxRedirects: 0 });
    const status = response.status();
    if (status < 300 || status >= 400) {
      const type = response.headers()['content-type'] ?? '';
      return {
        status,
        type,
        body: type.includes('text/html') ? await response.text() : '',
        at,
      };
    }

    const location = response.headers().location ?? '';
    if (!location) return { status, type: '', body: '', at };
    try {
      at = new URL(location, 'http://127.0.0.1').pathname;
    } catch {
      return { status, type: '', body: '', at };
    }
  }
  return { status: 508, type: '', body: '', at };
}

function internalPath(href: string, site: string): string | null {
  const value = href.trim();
  if (!value || value.startsWith('#') || /^[a-z]+:/i.test(value)) {
    // A full address is ours only when it names this same host; a link to
    // another host is that host's own crawl to make.
    try {
      const parsed = new URL(value);
      if (parsed.hostname !== `${site}.konfirs.localhost`) return null;
      return parsed.pathname;
    } catch {
      return null;
    }
  }
  if (!value.startsWith('/')) return null;
  // The anchor and the query are dropped: `?pismo=cir` is the same page in
  // the other script, and crawling both doubles the work and finds nothing
  // the first one did not.
  const [withoutHash] = value.split('#');
  const [path] = (withoutHash ?? '').split('?');
  return path ?? null;
}

// A hundred addresses on five hosts, each asked for and read. Minutes, not
// the one minute a test is given by default.
test.setTimeout(10 * 60 * 1000);

test('no internal link answers 404', async ({ request, page }) => {
  const bad: string[] = [];

  for (const site of SITES) {
    const seen = new Set<string>();
    let queue: Found[] = [{ path: '/', from: 'start' }];

    for (let depth = 0; depth <= DEPTH && queue.length > 0; depth += 1) {
      const next: Found[] = [];

      for (const one of queue) {
        if (seen.size >= BUDGET) break;
        const path = one.path;
        if (seen.has(path)) continue;
        if (SKIP.some((rule) => rule.test(path))) continue;
        seen.add(path);

        const answer = await ask(request, site, path);
        if (answer.status === 404) {
          bad.push(`${site}${path} answered 404, linked from ${one.from}`);
          continue;
        }
        if (answer.status >= 500) {
          bad.push(`${site}${path} answered ${String(answer.status)}, from ${one.from}`);
          continue;
        }

        // Only a page worth reading is walked further. The last level is
        // asked for and not read, which is what bounds the crawl.
        if (depth === DEPTH) continue;
        if (!answer.body) continue;

        await page.setContent(answer.body);
        const hrefs = await page.evaluate(() =>
          [...document.querySelectorAll('a[href]')].map((node) => node.getAttribute('href') ?? ''),
        );
        for (const href of hrefs) {
          const found = internalPath(href, site);
          if (found && !seen.has(found)) next.push({ path: found, from: `${site}${path}` });
        }
      }

      queue = next;
    }
  }

  expect(bad).toEqual([]);
});

/**
 * Every address the sitemap offers answers, and answers itself.
 *
 * Round 9: `/knjigovodstvo-za/it-i-programiranje` answered 301 to
 * `/racunovodstvo-za-it` and was still in the index, still ranking. An
 * address that redirects is not a page to offer: it costs a crawler a
 * round trip and it competes with the page it hands the reader to. The
 * same goes for anything that has gone, and for the drafts.
 *
 * So: not 404, not 500, and not a redirect either. A sitemap entry that
 * redirects is an entry that should have been removed.
 */
/**
 * What a visitor must never see on a page: one of our own marks, in either
 * script, or a frame standing in for a picture that has not arrived.
 *
 * Read in the markup and not in the scripts beside it, and in Cyrillic too:
 * the marks are looked for after a page has been converted, and `[DEMO]`
 * turned into `[ДЕМО]` stood on a home page for two rounds.
 */
function unfinished(html: string): string[] {
  const seen = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
  const marks = seen.match(/\[(?:PLACEHOLDER|PROVERITI|DEMO|CENA|ПЛА|ПРОВ|ДЕМО|ЦЕНА)[^<]{0,40}/g);
  const frames = seen.match(/data-placeholder="[A-Z]+-[A-Z]?\d+"/g);
  // And no note to ourselves: who types what, or where in the admin.
  const notes = seen
    .replace(/<[^>]*>/g, ' ')
    .match(
      /[^.]{0,40}(?:\badminu\b|у админу|Veljko (?:ih |ga |je )?(?:piše|upisuje|unosi|potvrđuje)|Вељко (?:их |га |је )?(?:пише|уписује|уноси|потврђује))[^.]{0,40}/g,
    );
  // The link is empty in the seed, so nothing about it may show.
  const whatsapp = seen.match(/[^<>]{0,40}(?:WhatsApp|wa\.me)[^<>]{0,20}/g);
  return [...(marks ?? []), ...(frames ?? []), ...(notes ?? []), ...(whatsapp ?? [])];
}

test('nothing the sitemap offers redirects or fails', async ({ request }) => {
  test.setTimeout(240_000);
  const bad: string[] = [];

  for (const site of SITES) {
    const asked = direct({ site, path: '/sitemap.xml' });
    const sitemap = await request.get(asked.url, { headers: asked.headers });
    expect(sitemap.status(), `${site} has no sitemap`).toBe(200);

    const xml = await sitemap.text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((found) => {
        try {
          return new URL(found[1] ?? '').pathname;
        } catch {
          return '';
        }
      })
      .filter(Boolean);

    expect(paths.length, `${site} has an empty sitemap`).toBeGreaterThan(0);

    const walk = async (path: string) => {
      const one = direct({ site, path });
      const response = await request.get(one.url, { headers: one.headers, maxRedirects: 0 });
      if (response.status() !== 200) {
        bad.push(`${site}${path} answered ${String(response.status())}`);
        return;
      }
      const cyrillic = path.startsWith('/en') ? null : direct({ site, path: `${path}?pismo=cir` });
      const pages = [await response.text()];
      if (cyrillic) {
        pages.push(await (await request.get(cyrillic.url, { headers: cyrillic.headers })).text());
      }
      for (const mark of new Set(pages.flatMap(unfinished))) bad.push(`${site}${path}: ${mark}`);
    };
    // Six at a time: every published page is here since round twelve, and one
    // after another they no longer fit into a test.
    const left = [...new Set(paths)];
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        for (let path = left.shift(); path; path = left.shift()) await walk(path);
      }),
    );
  }

  expect(bad).toEqual([]);
});
