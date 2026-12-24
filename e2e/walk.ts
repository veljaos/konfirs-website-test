import type { Browser, BrowserContext } from '@playwright/test';
import { url } from './pages';

/**
 * Every page a visitor can reach, opened in a browser, and what it says.
 *
 * It starts from each host's home page and sitemap and follows every link
 * it meets on the same host, so a page is read whether the sitemap knows of
 * it or not. The text is taken as a reader sees it: hidden parts, scripts
 * code and anything marked `translate="no"` are left out.
 */
export const SITES = ['www', 'liro', 'insights', 'intelligence', 'akademija'] as const;

/** Files and services, and the pages that want a sign-in or a one-time link. */
const SKIP = [
  /^\/(api|admin|_next)(\/|$)/,
  /^(\/en)?\/nalog\/(?!prijava|registracija|lozinka)/,
  /^(\/en)?\/nalog$/,
  /\.\w{2,5}$/,
];

export interface Read {
  site: string;
  path: string;
  /** One entry for each run of text on the page. */
  texts: string[];
  /** What stands past the right edge of the window, and by how much. */
  wide: string[];
}

export interface WalkOptions {
  /** In the address of every page: `?pismo=cir`. */
  cookies?: { name: string; value: string }[];
  /** Under which part of the site: `/en`, or everything outside it. */
  english?: boolean;
  tabs?: number;
  /** The width of the window. A phone is 390. */
  width?: number;
}

export async function walk(browser: Browser, options: WalkOptions = {}): Promise<Read[]> {
  const context = await browser.newContext({
    viewport: { width: options.width ?? 1280, height: 900 },
    reducedMotion: 'reduce',
  });
  if (options.cookies) {
    await context.addCookies(
      SITES.flatMap((site) =>
        options.cookies!.map((one) => ({ ...one, url: url({ site, path: '/' }) })),
      ),
    );
  }

  const queue: { site: string; path: string }[] = [];
  const seen = new Set<string>();
  const add = (site: string, path: string) => {
    const clean = path.replace(/\/+$/, '') || '/';
    if (SKIP.some((one) => one.test(clean))) return;
    if (/^\/en(\/|$)/.test(clean) !== (options.english ?? false)) return;
    if (seen.has(`${site}${clean}`)) return;
    seen.add(`${site}${clean}`);
    queue.push({ site, path: clean });
  };
  for (const site of SITES) {
    add(site, options.english ? '/en' : '/');
    for (const path of await sitemapOf(context, site)) add(site, path);
  }

  const out: Read[] = [];
  let busy = 0;
  await Promise.all(
    Array.from({ length: options.tabs ?? 5 }, async () => {
      const page = await context.newPage();
      while (queue.length > 0 || busy > 0) {
        const next = queue.shift();
        if (!next) {
          await new Promise((done) => setTimeout(done, 50));
          continue;
        }
        busy += 1;
        try {
          const answer = await page.goto(url(next), { waitUntil: 'load', timeout: 45_000 });
          if (!answer?.headers()['content-type']?.includes('text/html')) continue;
          // An address that hands over to the other language is not a page
          // of this one.
          const landed = new URL(page.url()).pathname;
          if (/^\/en(\/|$)/.test(landed) !== (options.english ?? false)) continue;
          const read = await page.evaluate(() => {
            const texts: string[] = [];
            const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            while (nodes.nextNode()) {
              const holder = nodes.currentNode.parentElement;
              const text = nodes.currentNode.nodeValue?.trim();
              if (!holder || !text) continue;
              if (holder.closest('script,style,noscript,template,code,[translate="no"]')) continue;
              if (!holder.checkVisibility({ visibilityProperty: true })) continue;
              texts.push(text);
            }
            // The page itself may not move sideways. A table or a strip of
            // cards that scrolls in its own box is not the page.
            const over = document.documentElement.scrollWidth - window.innerWidth;
            const wide =
              over <= 0
                ? []
                : [...document.querySelectorAll('body *')]
                    .filter((one) => one.getBoundingClientRect().right > window.innerWidth + 1)
                    .filter((one) => !one.querySelector('*') || one.matches('a,button'))
                    .slice(0, 3)
                    .map((one) => `${one.tagName} "${(one.textContent ?? '').trim().slice(0, 50)}"`)
                    .concat(`${String(over)} px`);
            const links = [...document.querySelectorAll('a[href]')].map(
              (link) => (link as HTMLAnchorElement).href,
            );
            return { texts, wide, links, host: window.location.hostname };
          });
          for (const link of read.links) {
            const to = new URL(link);
            if (to.hostname === read.host) add(next.site, decodeURI(to.pathname));
          }
          out.push({ ...next, texts: read.texts, wide: read.wide });
        } finally {
          busy -= 1;
        }
      }
      await page.close();
    }),
  );
  await context.close();
  return out;
}

async function sitemapOf(context: BrowserContext, site: string): Promise<string[]> {
  const page = await context.newPage();
  try {
    const answer = await page.goto(url({ site, path: '/sitemap.xml' }));
    const body = (await answer?.text()) ?? '';
    return [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((found) => new URL(found[1]!).pathname);
  } finally {
    await page.close();
  }
}
