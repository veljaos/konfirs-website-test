/**
 * Which pages the rest of the site hardly mentions.
 *
 *   node scripts/links-report.mjs [origin of www] [fewest]
 *
 * It reads every address in the five sitemaps the way a crawler does and
 * counts the links to each page from the text of other pages. The header and
 * the footer are left out: they are the same everywhere and say nothing
 * about which pages belong together. A page with fewer than two links to it
 * is listed.
 */
import http from 'node:http';
import https from 'node:https';

const base = new URL(process.argv[2] ?? 'http://www.konfirs.localhost:3301');
const fewest = Number(process.argv[3] ?? 2);
const root = base.hostname.replace(/^www\./, '');
const SITES = ['www', 'liro', 'insights', 'intelligence', 'akademija'];
const hostOf = (site) => (site === 'www' ? base.hostname : `${site}.${root}`);
const siteOf = (hostname) => {
  const name = hostname.replace(/^www\./, '');
  if (name === 'konfirs.com' || name === root) return 'www';
  const first = name.split('.')[0];
  return SITES.includes(first) && /konfirs\.(com|localhost)$/.test(name) ? first : null;
};

function get(site, path) {
  const local = root.endsWith('.localhost');
  const host = `${hostOf(site)}${base.port ? `:${base.port}` : ''}`;
  return new Promise((done, fail) => {
    const client = base.protocol === 'https:' ? https : http;
    client
      .get(
        {
          // Node does not resolve *.localhost; the browser does.
          host: local ? '127.0.0.1' : hostOf(site),
          port: base.port || undefined,
          path,
          headers: { host },
        },
        (answer) => {
          let body = '';
          answer.setEncoding('utf8');
          answer.on('data', (part) => (body += part));
          answer.on('end', () => done(body));
        },
      )
      .on('error', fail);
  });
}

const pages = new Map();
for (const site of SITES) {
  const xml = await get(site, '/sitemap.xml');
  for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(loc.replace(/&amp;/g, '&'));
    // The same page in other letters is the same page.
    if (url.search) continue;
    pages.set(`${site}${url.pathname}`, { site, path: url.pathname, from: new Set() });
  }
}

const queue = [...pages.values()];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let page = queue.shift(); page; page = queue.shift()) {
      const html = (await get(page.site, page.path))
        .replace(/<script[\s\S]*?<\/script>/g, '')
        .replace(/<header[\s>][\s\S]*?<\/header>/, '')
        .replace(/<footer[\s>][\s\S]*?<\/footer>/g, '');
      const here = `${page.site}${page.path}`;
      for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
        let url;
        try {
          url = new URL(href.replace(/&amp;/g, '&'), `${base.protocol}//${hostOf(page.site)}`);
        } catch {
          continue;
        }
        const site = siteOf(url.hostname);
        const there = site && `${site}${url.pathname.replace(/(.)\/$/, '$1')}`;
        if (there && there !== here) pages.get(there)?.from.add(here);
      }
    }
  }),
);

const poor = [...pages.entries()]
  .filter(([, page]) => page.from.size < fewest)
  .sort(([one], [two]) => one.localeCompare(two));
for (const [name, page] of poor) {
  console.log(`${String(page.from.size)}  ${name}  ${[...page.from].join(' ')}`);
}
console.log(
  `\n${String(poor.length)} of ${String(pages.size)} pages have fewer than ${String(fewest)} links.`,
);
