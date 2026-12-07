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
  'blog',
  'kalkulatori',
  'dokumenti',
  'baza-znanja',
  'knjigovodstvo-za',
  'recnik',
  'studije',
  'kalendar-rokova',
  'upitnik',
  'pausal-ili-doo',
  'pretraga',
  'kursevi',
  'nalog',
  'bilten',
] as const;

export type CodeRoute = (typeof CODE_ROUTES)[number];

const ROUTES_BY_SITE: Record<SiteKey, readonly CodeRoute[]> = {
  www: [
    'blog',
    'kalkulatori',
    'dokumenti',
    'baza-znanja',
    'knjigovodstvo-za',
    'kalendar-rokova',
    'upitnik',
    'pausal-ili-doo',
    'pretraga',
    'nalog',
    'bilten',
  ],
  liro: ['blog', 'pretraga', 'nalog', 'bilten'],
  intelligence: ['blog', 'studije', 'pretraga', 'nalog', 'bilten'],
  insights: ['blog', 'recnik', 'pretraga', 'nalog', 'bilten'],
  akademija: ['blog', 'kursevi', 'pretraga', 'nalog', 'bilten'],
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
