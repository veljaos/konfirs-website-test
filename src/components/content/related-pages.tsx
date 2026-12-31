import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { payloadClient } from '@/lib/payload/client';
import { applyScript } from '@/lib/i18n/script';
import { requestContext } from '@/lib/request-context';
import { placedBeside } from '@/lib/links/neighbours';
import { pricedHere } from '@/lib/links/service-rows';
import { chosenRelated, relatedFor } from '@/lib/search/related';
import { localePath, absoluteUrl } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import type { RelatedPage } from '@/lib/search/related';
import { Section } from '@/components/sections/section';
import type { SiteKey } from '@/lib/site';

/**
 * "Povezano", under a text.
 *
 * It does not say whether the pages were chosen by an editor or found by
 * meaning, because a reader cannot use that and it would read as an excuse.
 * A page on another host is a full address, so the link lands where it is
 * meant to rather than on a 404 under the wrong name.
 */
export async function RelatedPages({
  items,
  site,
  locale,
}: {
  items: RelatedPage[];
  site: SiteKey;
  locale: Locale;
}) {
  if (!items.length) return null;
  const t = await getTranslations('search');
  const { script } = await requestContext();

  return (
    <section className="border-border mt-12 border-t pt-6 first:mt-0">
      <h2 className="text-lg">{t('related')}</h2>
      <ul className="mt-3 flex flex-col gap-2 text-sm">
        {items.map((one) => (
          <li key={`${one.site}${one.path}`}>
            <Link
              href={
                one.site === site
                  ? localePath(one.path, locale)
                  : absoluteUrl(one.path, one.site, locale)
              }
              className="text-accent-text underline underline-offset-4"
            >
              {applyScript(
                one.price ? t('priceOf', { name: one.title }) : one.title,
                locale,
                script,
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * "Povezano" for one document, worked out and drawn.
 *
 * One line at the bottom of a detail page. It reads the pages the editor
 * chose and, where there are none, the three nearest by meaning, so every
 * text has somewhere to go next without anybody having to maintain a list.
 */
export async function Related({
  row,
  site,
  locale,
  path,
  text,
}: {
  row: Record<string, unknown>;
  site: SiteKey;
  locale: Locale;
  path: string;
  /** What the nearest pages are measured against: the title and the summary. */
  text: string;
}) {
  const payload = await payloadClient();
  const items = [
    ...(await pricedHere(payload, { site, locale, path })),
    ...(await relatedFor(payload, row, { site, locale, path, text })),
  ];
  if (!items.length) return null;
  // It stands after the last band of the page, so it brings a band with it.
  return (
    <Section spacing="tight">
      <RelatedPages items={items} site={site} locale={locale} />
    </Section>
  );
}

/** "Povezano" on a page that belongs to no list: what an editor chose, or what we put beside it. */
export async function Beside({
  row = {},
  site,
  locale,
  path,
}: {
  row?: Record<string, unknown>;
  site: SiteKey;
  locale: Locale;
  /** Its Serbian address, whichever language it is read in. */
  path: string;
}) {
  const chosen = chosenRelated(row, site);
  const items = [
    ...(await pricedHere(await payloadClient(), { site, locale, path })),
    ...(chosen.length ? chosen : await placedBeside(site, locale, path)),
  ];
  if (!items.length) return null;
  return (
    <Section spacing="tight">
      <RelatedPages items={items} site={site} locale={locale} />
    </Section>
  );
}
