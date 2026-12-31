import { notFound } from 'next/navigation';
import { SITE_KEYS, type SiteKey } from './site';

/**
 * Which hosts serve which code routes.
 *
 * Every host shares one route tree, because the proxy rewrites the host into
 * the path (see proxy.ts). That is what makes a new host cheap, and it has
 * one consequence: without a table like this, `/recnik` would answer on all
 * five hosts and four of them would serve an empty glossary for a search
 * engine to index.
 *
 * So this is the route half of the brief's host map, in code. A route that is
 * not listed for a host is not found there. Pages written as `pages`
 * documents need no entry: a document exists for a host or it does not.
 */
export const CODE_ROUTES = [
  // Who signs a text, with what is behind the signature.
  'autori',
  'blog',
  'kalkulatori',
  'dokumenti',
  'baza-znanja',
  'knjigovodstvo-za',
  'recnik',
  'studije',
  'kalendar-rokova',
  'srednji-kurs',
  'sifarnici',
  'upitnik',
  'pausal-ili-doo',
  'kako-citati-bilans',
  // The programs Konfirs and Liro publish, and the builds of each.
  'programi',
  'pretraga',
  'kursevi',
  // Konfirs Akademija. Buying a training, taking a seat somebody bought,
  // sitting a test, and the public verification of a document.
  'kupovina',
  // Changing one's mind: the law gives a private buyer fourteen days.
  'odustanak',
  'mesto',
  'ispit',
  // The three questions weeks after a training, opened from a message.
  'ponavljanje',
  'provera',
  // The revocation list a badge points at, which has to be fetchable by
  // anybody's verifier.
  'status',
  'nalog',
  'bilten',
] as const;

export type CodeRoute = (typeof CODE_ROUTES)[number];

const ROUTES_BY_SITE: Record<SiteKey, readonly CodeRoute[]> = {
  www: [
    'autori',
    'blog',
    'kalkulatori',
    'dokumenti',
    'baza-znanja',
    'knjigovodstvo-za',
    'kalendar-rokova',
    'srednji-kurs',
    'sifarnici',
    'upitnik',
    'pausal-ili-doo',
    'programi',
    'pretraga',
    'nalog',
    'bilten',
  ],
  liro: ['blog', 'pretraga', 'nalog', 'bilten'],
  intelligence: ['blog', 'studije', 'pretraga', 'nalog', 'bilten'],
  insights: ['blog', 'recnik', 'kako-citati-bilans', 'pretraga', 'nalog', 'bilten'],
  akademija: [
    'blog',
    'kursevi',
    'kupovina',
    'odustanak',
    'mesto',
    'ispit',
    'ponavljanje',
    'provera',
    'status',
    'pretraga',
    'nalog',
    'bilten',
  ],
};

export function serves(site: SiteKey, route: CodeRoute): boolean {
  return ROUTES_BY_SITE[site].includes(route);
}

/** Every host that serves a route, for the sitemap and for cross-host links. */
export function sitesServing(route: CodeRoute): SiteKey[] {
  return SITE_KEYS.filter((site) => serves(site, route));
}

/**
 * Called at the top of a code route: a host that does not serve this route
 * answers as if the address did not exist, which is what it means.
 */
export function requireRoute(site: SiteKey, route: CodeRoute): void {
  if (!serves(site, route)) notFound();
}

/**
 * Which part of a route the application renders itself.
 *
 * `index` is the route's own address, `children` everything under it. The
 * distinction matters because several sections are an editor's page over a
 * code-rendered detail route: `/dokumenti` is a `pages` document with an
 * introduction on it, while `/dokumenti/ugovor-o-delu` is built from the
 * collection. Next matches the folder in the route tree before the catch-all
 * that renders pages, so a document saved where code already answers is never
 * seen by anyone.
 */
const RENDERED: Record<CodeRoute, { index: boolean; children: boolean }> = {
  autori: { index: false, children: true },
  blog: { index: true, children: true },
  kalkulatori: { index: false, children: true },
  dokumenti: { index: false, children: true },
  'baza-znanja': { index: false, children: true },
  'knjigovodstvo-za': { index: true, children: true },
  recnik: { index: true, children: true },
  studije: { index: false, children: true },
  'kalendar-rokova': { index: true, children: false },
  'srednji-kurs': { index: true, children: false },
  sifarnici: { index: true, children: true },
  upitnik: { index: true, children: false },
  'pausal-ili-doo': { index: true, children: false },
  'kako-citati-bilans': { index: true, children: false },
  // The list of programs is an editor's page; a program's own page and its
  // latest.json are rendered here.
  programi: { index: false, children: true },
  pretraga: { index: true, children: false },
  kursevi: { index: true, children: true },
  kupovina: { index: false, children: true },
  odustanak: { index: true, children: false },
  mesto: { index: false, children: true },
  ispit: { index: false, children: true },
  ponavljanje: { index: false, children: true },
  provera: { index: true, children: true },
  status: { index: false, children: true },
  nalog: { index: true, children: true },
  bilten: { index: true, children: true },
};

/**
 * Whether the application already answers at this path on this host, so that
 * a `pages` document saved there would never be reached.
 */
export function isCodeRendered(site: SiteKey, slug: string): boolean {
  const segments = slug.replace(/^\/+|\/+$/g, '').split('/');
  const first = segments[0] ?? '';
  if (!(CODE_ROUTES as readonly string[]).includes(first)) return false;

  const route = first as CodeRoute;
  if (!serves(site, route)) return false;

  return segments.length === 1 ? RENDERED[route].index : RENDERED[route].children;
}
