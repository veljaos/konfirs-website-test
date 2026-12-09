/**
 * Liro Business Apps, as the site sees it.
 *
 * There is no trial account. What a visitor can do before they buy is open
 * the public demo: one ready-made company, nothing to register, nothing
 * saved. The demo comes after Liro Core, so the address is a variable, and
 * until it is set the site says nothing about a demo at all: no button, no
 * sentence describing it, and no page that explains something the visitor
 * cannot open. A promise you cannot keep today is worse than silence.
 *
 * Every demo call to action on the site is written as a link to `/demo`.
 * This module is the one place that decides what that link really is: the
 * demo itself in a new tab once the address exists, and the written enquiry
 * until then. `/demo` itself redirects to the enquiry while there is no
 * demo, so the address keeps working and never describes a ghost.
 */

import { DEFAULT_LOCALE, type Locale } from './i18n/locales';
import { localePath } from './i18n/paths';

/** The address a demo call to action is written as, in the CMS and in seeds. */
export const DEMO_PATH = '/demo';

/**
 * The written enquiry, which is the Liro call to action while there is no
 * demo and a page of its own either way. One slug per language, because an
 * English reader reads English addresses.
 */
const ENQUIRY_SLUG: Record<Locale, string> = { sr: '/upit', en: '/enquiry' };

/** Where the written enquiry lives, in the reader's language. */
export function enquiryPath(locale: Locale = DEFAULT_LOCALE): string {
  return localePath(ENQUIRY_SLUG[locale] ?? ENQUIRY_SLUG[DEFAULT_LOCALE], locale);
}

/**
 * A sentence that is only true once the demo exists.
 *
 * Copy carrying this mark is written in the admin as it will read on the
 * day the demo opens, and a visitor reads it only from that day. It works
 * like `[PLACEHOLDER]`: the mark is a rule, not a note. The preview shows
 * the mark, so the person writing the page can see why a line is quiet.
 */
export const DEMO_MARK = '[DEMO]';

/** The public demo, if it exists yet. */
export function liroDemoUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_LIRO_DEMO_URL?.trim();
  if (!url) return null;
  return /^https?:\/\//.test(url) ? url : null;
}

export function demoIsReady(): boolean {
  return liroDemoUrl() !== null;
}

/**
 * Does this address only exist because of the demo?
 *
 * `/demo` is a real page with a real purpose the day the demo opens. Until
 * then it has nothing to show, so it hands the visitor to the enquiry
 * instead of describing a demo nobody can click.
 */
export function demoPageRedirects(site: string, slug: string, ready = demoIsReady()): boolean {
  return site === 'liro' && (slug === 'demo' || slug === 'probni') && !ready;
}

export interface DemoCta {
  label?: string | null;
  href?: string | null;
  external?: boolean;
  event?: string;
}

export interface DemoLabels {
  /** What the button says when the demo exists. */
  demo: string;
  /** What it says until then. */
  enquiry: string;
  /** Where it goes until then, in the reader's language. */
  enquiryHref: string;
}

/**
 * Turns a call to action into what it really is.
 *
 * Anything that is not a link to `/demo` comes back untouched. A link to
 * `/demo` becomes the demo itself, in a new tab and counted, once the
 * address exists; until then it becomes the written enquiry, because a
 * button labelled "Isprobajte demo" with no demo behind it is a lie the
 * visitor only discovers after clicking.
 */
export function resolveDemoCta<T extends DemoCta | null | undefined>(
  cta: T,
  labels: DemoLabels,
  url: string | null = liroDemoUrl(),
): T {
  if (!cta?.href || cta.href !== DEMO_PATH) return cta;
  if (url) {
    return {
      ...cta,
      label: cta.label ?? labels.demo,
      href: url,
      external: true,
      event: 'liro_demo_opened',
    } as T;
  }
  return { ...cta, label: labels.enquiry, href: labels.enquiryHref } as T;
}

/**
 * One section of a page, without the lines that need the demo.
 *
 * A marked line is dropped while there is no demo and loses its mark once
 * there is one, so the same stored copy serves both days. A marked heading
 * takes its whole section with it: a section whose heading only makes sense
 * with the demo has nothing left to say without it.
 */
export function demoCopy<T extends Record<string, unknown>>(
  block: T,
  ready = demoIsReady(),
): T | null {
  let marked = false;
  for (const value of Object.values(block)) {
    if (typeof value === 'string' && value.includes(DEMO_MARK)) marked = true;
  }
  if (!marked) return block;

  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(block)) {
    if (typeof value !== 'string' || !value.includes(DEMO_MARK)) {
      out[key] = value;
      continue;
    }
    if (ready) {
      out[key] = value.replaceAll(DEMO_MARK, '').replace(/\s+/g, ' ').trim();
      continue;
    }
    if (key === 'heading') return null;
  }
  return out as T;
}
