import type { RightsTexts } from '@/components/commerce/consumer-rights';
import { academySettings } from '@/lib/academy/settings';
import { billingDetails } from '@/lib/commerce/billing';
import { legalUrl, withdrawalUrl } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import { forReader, requestContext } from '@/lib/request-context';
import { consentFor, fillText, wordsFor, type BoughtPart } from './purchase';
import { withdrawalSettings, type WithdrawalSettings } from './settings';

/** The texts beside the button, for this purchase and in this language. */
export async function rightsTexts(
  parts: Pick<BoughtPart, 'treatment' | 'course'>[],
  locale: Locale,
): Promise<RightsTexts> {
  const { settings, fill } = await withdrawalTexts(locale);
  const texts = await forReader(
    {
      notice: fill(settings.notice),
      consent: consentFor(parts, settings),
      withoutConsent: fill(settings.withoutConsent),
      button: settings.button,
      companyTerms: settings.companyTerms,
    },
    locale,
  );
  const { site } = await requestContext();
  return {
    ...texts,
    withdrawalHref: withdrawalUrl(site, locale),
    // The terms are one page, on konfirs.com, whichever host this is.
    termsHref: legalUrl('/pravno/uslovi', site),
  };
}

/** The settings with whatever a text about nobody's purchase in particular may name. */
export async function withdrawalTexts(
  locale: Locale,
): Promise<{ settings: WithdrawalSettings; fill: (text: string) => string }> {
  const settings = await withdrawalSettings(locale);
  const words = wordsFor({
    billing: await billingDetails(),
    sellerEmail: (await academySettings()).senderEmail,
    settings,
  });
  return { settings, fill: (text) => fillText(text, words) };
}
