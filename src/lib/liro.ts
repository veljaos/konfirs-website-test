/**
 * Liro Business Apps, as the site sees it.
 *
 * There is no trial account. What a visitor can do before they buy is open
 * the public demo: one ready-made company, nothing to register, nothing
 * saved. The demo comes after Liro Core, so the address is a variable, and
 * until it is set there is no demo button anywhere, because a button that
 * leads nowhere is worse than no button.
 *
 * Every demo call to action on the site is written as a link to `/demo`.
 * This module is the one place that decides what that link really is: the
 * demo itself in a new tab once the address exists, and the written enquiry
 * on `/demo` until then.
 */

/** The address a demo call to action is written as, in the CMS and in seeds. */
export const DEMO_PATH = '/demo';

/** Where the written enquiry lives while there is no demo to open. */
export const ENQUIRY_ANCHOR = '/demo#upit';

/** The public demo, if it exists yet. */
export function liroDemoUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_LIRO_DEMO_URL?.trim();
  if (!url) return null;
  return /^https?:\/\//.test(url) ? url : null;
}

export function demoIsReady(): boolean {
  return liroDemoUrl() !== null;
}

export interface DemoCta {
  label?: string | null;
  href?: string | null;
  external?: boolean;
  event?: string;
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
  labels: { demo: string; enquiry: string },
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
  return { ...cta, label: labels.enquiry, href: ENQUIRY_ANCHOR } as T;
}
