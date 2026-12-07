import { cache } from 'react';
import { payloadClient } from '@/lib/payload/client';
import type { Locale } from '@/lib/i18n/locales';
import type { BillingDetails } from '@/payload/globals/billing';

/**
 * The billing settings, read once per request.
 *
 * The note is the only localized field, so the locale is optional: a page
 * that prints the note passes one, and the order action does not need to.
 */
export const billingDetails = cache(async (locale?: Locale): Promise<BillingDetails> => {
  const payload = await payloadClient();
  const found = (await payload.findGlobal({
    slug: 'billing',
    ...(locale ? { locale } : {}),
    depth: 0,
    overrideAccess: true,
  })) as unknown as BillingDetails;
  return found ?? {};
});
