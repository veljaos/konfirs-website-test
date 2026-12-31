import type { RightsTexts } from '@/components/commerce/consumer-rights';
import { academySettings } from '@/lib/academy/settings';
import { billingDetails } from '@/lib/commerce/billing';
import { legalUrl, withdrawalUrl } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import { LEGAL_DOCUMENTS, legalPath } from '@/lib/legal/documents';
import { isOpen } from '@/lib/legal/gates';
import { textsOfPurchase, type BoughtThing } from '@/lib/legal/purchase';
import { confirmedVersions, inForce } from '@/lib/legal/store';
import { payloadClient } from '@/lib/payload/client';
import { today } from '@/lib/time/day';
import { forReader, requestContext } from '@/lib/request-context';
import { consentFor, fillText, wordsFor, type BoughtPart } from './purchase';
import { withdrawalSettings, type WithdrawalSettings } from './settings';

/** The texts beside the button, for this purchase and in this language. */
export async function rightsTexts(
  parts: Pick<BoughtPart, 'treatment' | 'course'>[],
  locale: Locale,
  plans: NonNullable<BoughtThing['plan']>[] = [],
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
  const payload = await payloadClient();
  // Only what is in force is offered to be accepted; the terms of the site
  // are there from before the first confirmed version.
  const linked = async (privatePerson: boolean) => {
    const keys = new Set(
      (plans.length ? plans : [undefined]).flatMap((plan) =>
        textsOfPurchase({ plan, privatePerson }),
      ),
    );
    const confirmed = await confirmedVersions(payload, { document: { in: [...keys] } });
    return forReader(
      [...keys]
        .filter(
          (key) =>
            key === 'uslovi' ||
            inForce(
              confirmed.filter((one) => one.document === key),
              today(),
            ),
        )
        // The terms are on konfirs.com, whichever host this is.
        .map((key) => ({ label: LEGAL_DOCUMENTS[key], href: legalUrl(legalPath(key), site) })),
      locale,
    );
  };
  return {
    ...texts,
    withdrawalHref: withdrawalUrl(site, locale),
    personClosed: !(await isOpen(payload, 'privateSale')),
    accept: { company: await linked(false), person: await linked(true) },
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
