/**
 * The host table. Adding a host means adding one entry here, one Caddy block
 * and, if it needs pages of its own, one set of seeded `pages` documents.
 * No route group per host: the middleware rewrites the host into the first
 * path segment, so every host shares the same route tree (see middleware.ts).
 *
 * Editable chrome (navigation, footer, contact, announcement) lives in the
 * `siteSettings` global, not here. This file holds only what code needs to
 * know before it reaches the database.
 */

export const SITE_KEYS = ['www', 'liro', 'intelligence', 'insights', 'akademija'] as const;

export type SiteKey = (typeof SITE_KEYS)[number];

/**
 * The four themes of the design system. Several hosts can share one: the
 * academy is dressed as Konfirs.
 */
export const THEME_KEYS = ['konfirs', 'liro', 'insights', 'intelligence'] as const;

export type ThemeKey = (typeof THEME_KEYS)[number];

export interface SiteConfig {
  key: SiteKey;
  /** Production host, without scheme. */
  host: string;
  /** Local development host. Add it to /etc/hosts or use *.localhost. */
  devHost: string;
  /** Shown in the header, the host switcher and the title suffix. */
  name: string;
  /** One line, used in the host switcher and in the default meta description. */
  blurb: string;
  /** Value of the `data-theme` attribute; tokens.css keys every colour off it. */
  theme: ThemeKey;
  /** schema.org type used by the Organization-level JSON-LD of this host. */
  schemaType: string;
}

export const SITES: Record<SiteKey, SiteConfig> = {
  www: {
    key: 'www',
    host: 'konfirs.com',
    devHost: 'www.konfirs.localhost',
    name: 'Konfirs',
    blurb: 'Računovodstvo i administracija za male firme',
    theme: 'konfirs',
    schemaType: 'AccountingService',
  },
  liro: {
    key: 'liro',
    host: 'liro.konfirs.com',
    devHost: 'liro.konfirs.localhost',
    name: 'Liro Business Apps',
    blurb: 'Poslovne aplikacije za male firme',
    theme: 'liro',
    schemaType: 'SoftwareApplication',
  },
  intelligence: {
    key: 'intelligence',
    host: 'intelligence.konfirs.com',
    devHost: 'intelligence.konfirs.localhost',
    name: 'Konfirs Intelligence',
    blurb: 'Operaciona istraživanja i statistika za poslovne odluke',
    theme: 'intelligence',
    schemaType: 'Service',
  },
  insights: {
    key: 'insights',
    host: 'insights.konfirs.com',
    devHost: 'insights.konfirs.localhost',
    name: 'Konfirs Insights',
    blurb: 'Izveštaji koje vlasnik razume',
    theme: 'insights',
    schemaType: 'Service',
  },
  akademija: {
    key: 'akademija',
    host: 'akademija.konfirs.com',
    devHost: 'akademija.konfirs.localhost',
    name: 'Konfirs Akademija',
    blurb: 'Kursevi i sertifikati',
    theme: 'konfirs',
    schemaType: 'Course',
  },
};

export const DEFAULT_SITE: SiteKey = 'www';

/** Hosts that answer with a permanent redirect instead of content. */
export const REDIRECT_HOSTS: Record<string, string> = {
  'konfirs.rs': 'https://konfirs.com',
  'www.konfirs.rs': 'https://konfirs.com',
  'konfirs.rs.localhost': 'https://konfirs.com',
};

export function isSiteKey(value: string | undefined): value is SiteKey {
  return !!value && (SITE_KEYS as readonly string[]).includes(value);
}

/**
 * Resolve a `Host` header to a site. Ports are ignored so that
 * `liro.konfirs.localhost:3000` resolves like the host it stands for.
 * An unknown host falls back to the main site rather than erroring.
 */
export function siteFromHost(hostHeader: string | null | undefined): SiteKey {
  if (!hostHeader) return DEFAULT_SITE;
  const host = hostHeader.toLowerCase().split(':')[0] ?? '';
  for (const site of Object.values(SITES)) {
    if (host === site.host || host === `www.${site.host}` || host === site.devHost) return site.key;
  }
  // A bare `konfirs.localhost` or an unrecognised host serves the main site.
  return DEFAULT_SITE;
}

/**
 * The host a person asked for.
 *
 * After a server action that redirects, Next reads the new page itself, from
 * `localhost`, and sends it with the answer. Read by its `Host` alone that
 * request is for konfirs.com, so a page only the Akademija has came back
 * empty. The original host travels with it in `x-forwarded-host`, which is
 * believed only when the request came from the server itself.
 */
export function askedHost(headers: { get(name: string): string | null }): string | null {
  const host = headers.get('host');
  const inside = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1?\])(:\d+)?$/i.test(host ?? '');
  return inside ? (headers.get('x-forwarded-host') ?? host) : host;
}

export function siteConfig(key: SiteKey): SiteConfig {
  return SITES[key];
}

/** Absolute origin of a host, for canonical URLs, sitemaps and e-mail links. */
export function siteOrigin(key: SiteKey): string {
  const devPort = process.env.PORT ?? '3000';
  const isDev = process.env.NODE_ENV !== 'production';
  const site = SITES[key];
  // The real hosts are https and nothing else. This was a setting once, and a
  // `.env` copied from the example told Google the site was http.
  return isDev ? `http://${site.devHost}:${devPort}` : `https://${site.host}`;
}

export const ALL_SITES: SiteConfig[] = SITE_KEYS.map((key) => SITES[key]);
