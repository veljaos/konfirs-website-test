import { cache } from 'react';
import { payloadClient } from '@/lib/payload/client';
import type { Locale } from '@/lib/i18n/locales';
import { pageBySlug } from '@/lib/payload/queries';
import type { Firm } from './json-ld';

/** `11118 Beograd (Vračar)` into its number and its town. */
export function cityOf(value: string | null | undefined): {
  postalCode: string | null;
  city: string | null;
} {
  const text = (value ?? '').replace(/\(.*?\)/g, ' ').trim();
  const postalCode = /\b\d{5}\b/.exec(text)?.[0] ?? null;
  const city = text
    .replace(/\b\d{5}\b/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { postalCode, city: city || null };
}

/** What the firm says of itself to a search engine: the line of its home page. */
export async function firmWords(locale: Locale): Promise<string | null> {
  const home = await pageBySlug('www', 'pocetna', locale);
  const words = (home?.seo as { description?: string | null } | undefined)?.description;
  return words?.trim() || null;
}

/**
 * The firm as its own papers have it: the settings the pro forma is printed
 * from, and the list of profiles an administrator keeps.
 */
export const firmData = cache(async (description: string): Promise<Firm> => {
  const payload = await payloadClient();
  const how = { depth: 0, overrideAccess: true } as const;
  const [billing, engines, settings] = await Promise.all([
    payload.findGlobal({ slug: 'billing', ...how }),
    payload.findGlobal({ slug: 'searchEngines', ...how }),
    payload.findGlobal({ slug: 'siteSettings', ...how }),
  ]);
  const contact = settings.sites?.find((one) => one.site === 'www')?.contact;
  return {
    legalName: billing.companyName ?? 'Konfirs d.o.o. Beograd',
    description,
    email: contact?.email ?? 'office@konfirs.com',
    street: billing.address?.trim() || null,
    ...cityOf(billing.city),
    pib: billing.pib?.trim() || null,
    mb: billing.mb?.trim() || null,
    profiles: (engines.profiles ?? []).map((one) => one.url),
  };
});

/** The codes the consoles ask for, for the head of every page. */
export const verificationCodes = cache(async () => {
  const payload = await payloadClient();
  const { googleCode, bingCode } = await payload.findGlobal({
    slug: 'searchEngines',
    depth: 0,
    overrideAccess: true,
  });
  return {
    ...(googleCode ? { google: googleCode } : {}),
    ...(bingCode ? { other: { 'msvalidate.01': bingCode } } : {}),
  };
});
