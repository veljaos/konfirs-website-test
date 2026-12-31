import { NextResponse, type NextRequest } from 'next/server';
import {
  DEFAULT_LOCALE,
  SCRIPT_COOKIE,
  SCRIPT_PARAM,
  isLocale,
  isScript,
} from '@/lib/i18n/locales';
import {
  LOCALE_HEADER,
  PATH_HEADER,
  SCRIPT_HEADER,
  SITE_HEADER,
  normaliseScript,
} from '@/lib/i18n/script';
import { CLOSED_HEADER, indexable } from '@/lib/seo/indexable';
import { serbianOnly } from '@/lib/i18n/serbian-only';
import { retiredTo } from '@/lib/retired-paths';
import { askedHost, REDIRECT_HOSTS, siteFromHost } from '@/lib/site';

/**
 * Next calls this file `proxy` from 16 onwards; it was `middleware` before,
 * and the brief names it that. Same job, current name.
 *
 * One request passes through three decisions.
 *
 * 1. Which host is this? `konfirs.rs` is answered with a permanent redirect;
 *    everything else resolves to a site key. Caddy redirects `konfirs.rs`
 *    too, in front of the application; this is the safety net.
 * 2. Which locale? The default locale has no prefix, the others carry theirs.
 * 3. Which script? `?pismo=cir` is remembered in a cookie.
 *
 * The result is rewritten to `/{site}/{locale}{path}`, which is the shape of
 * the route tree. The host never appears in a URL a reader sees.
 */

const PASS_THROUGH = ['/_next', '/admin', '/api', '/robots.txt', '/sitemap.xml', '/_vercel'];

/**
 * Every answer of every host says noindex until the site is opened, pages and
 * files alike. It is said here, once, and not in robots.txt: a crawler that
 * is kept out never reads the header, and an address it knows from somebody's
 * link can then still turn up in results.
 */
export default function proxy(request: NextRequest): NextResponse {
  const response = route(request);
  if (!indexable()) response.headers.set(...CLOSED_HEADER);
  return response;
}

/** The file IndexNow asks for, to see that the host is ours: `/<key>.txt`. */
const INDEX_NOW_FILE = /^\/([0-9a-f]{32})\.txt$/;

/** What browsers, phones and search engines ask for by name. */
const HOST_FILES = new Set([
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/manifest.webmanifest',
]);

function route(request: NextRequest): NextResponse {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;

  if (PASS_THROUGH.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return NextResponse.next();
  }

  const keyFile = INDEX_NOW_FILE.exec(pathname);
  if (keyFile) {
    return NextResponse.rewrite(new URL(`/api/indexnow/${String(keyFile[1])}`, nextUrl));
  }

  // The same address on every host, and each host its own picture.
  if (HOST_FILES.has(pathname)) {
    const own = siteFromHost(request.headers.get('host'));
    return NextResponse.rewrite(new URL(`/brand/icons/${own}${pathname}`, nextUrl));
  }

  /*
   * Anything with a file extension is a static asset, not a page, and goes
   * straight through without being rewritten onto a host and a language.
   *
   * With one exception: `/programi/<program>/latest.json`, which is a route
   * of ours that happens to end in a file name, because the program reading
   * it expects a file name. Without this it never reached the route and a
   * program checking for its own update got a 404.
   */
  if (/\.[a-z0-9]+$/i.test(pathname) && !pathname.endsWith('/latest.json')) {
    return NextResponse.next();
  }

  const hostHeader = askedHost(request.headers);
  const bareHost = (hostHeader ?? '').toLowerCase().split(':')[0] ?? '';
  const redirectTo = REDIRECT_HOSTS[bareHost];
  if (redirectTo) {
    const target = new URL(`${redirectTo}${pathname}${nextUrl.search}`);
    return NextResponse.redirect(target, 301);
  }

  const site = siteFromHost(hostHeader);

  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];
  const locale = isLocale(first) && first !== DEFAULT_LOCALE ? first : DEFAULT_LOCALE;
  const rest = locale === DEFAULT_LOCALE ? segments : segments.slice(1);

  // `/sr/...` is the default locale spelled out: send it to the clean form so
  // one page never answers on two URLs.
  if (isLocale(first) && first === DEFAULT_LOCALE) {
    const clean = `/${segments.slice(1).join('/')}`;
    return NextResponse.redirect(new URL(`${clean}${nextUrl.search}`, nextUrl), 308);
  }

  // A deleted page answers with the thing that replaced it, in the reader's
  // own language, rather than with a 404.
  const retired = retiredTo(`/${rest.join('/')}`);
  if (retired) {
    const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
    return NextResponse.redirect(new URL(`${prefix}${retired}${nextUrl.search}`, nextUrl), 301);
  }

  // A page that stays in Serbian has no English address, only its own.
  if (locale !== DEFAULT_LOCALE && serbianOnly(site, `/${rest.join('/')}`)) {
    return NextResponse.redirect(new URL(`/${rest.join('/')}${nextUrl.search}`, nextUrl), 308);
  }

  const asked = nextUrl.searchParams.get(SCRIPT_PARAM);
  const cookieScript = request.cookies.get(SCRIPT_COOKIE)?.value;
  const script = normaliseScript(isScript(asked ?? undefined) ? asked : cookieScript);

  const internal = new URL(nextUrl);
  internal.pathname = `/${site}/${locale}${rest.length ? `/${rest.join('/')}` : ''}`;

  const headers = new Headers(request.headers);
  headers.set(SITE_HEADER, site);
  headers.set(LOCALE_HEADER, locale);
  headers.set(SCRIPT_HEADER, script);
  headers.set(PATH_HEADER, `${pathname}${nextUrl.search}`);

  const response = NextResponse.rewrite(internal, { request: { headers } });

  if (asked && isScript(asked) && asked !== cookieScript) {
    response.cookies.set(SCRIPT_COOKIE, asked, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      httpOnly: false,
      domain: process.env.COOKIE_DOMAIN || undefined,
    });
  }

  response.headers.set(SITE_HEADER, site);
  return response;
}

/*
 * Every path but the ones the application answers itself. The exclusions are
 * whole segments: without the `(?:/|$)`, `admin` also swallowed
 * `/administracija`, which then fell through to Payload's admin tree and
 * answered 404. A page whose slug begins with the name of an excluded route
 * is an ordinary page, and must reach the rewrite.
 */
export const config = {
  matcher: ['/((?!_next/|admin(?:/|$)|api(?:/|$)).*)'],
};
