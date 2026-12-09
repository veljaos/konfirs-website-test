import { notFound } from 'next/navigation';
import { Catalogue } from '@/components/academy/catalogue';
import { publishedTrainingCount } from '@/lib/academy/data';
import { renderPage } from '@/components/blocks/render-page';
import { isLocale } from '@/lib/i18n/locales';
import { isSiteKey } from '@/lib/site';

export { generatePageMetadata as generateMetadata } from '@/components/blocks/render-page';

/**
 * The home page of a host: the `pages` document whose slug is `pocetna`.
 *
 * Akademija is the one exception. Its home is the catalogue from the moment
 * the first training is published; until then the written page stays, because
 * a catalogue with nothing in it is a worse page than one that says the
 * material is being written.
 */
export default async function HomePage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;

  if (site === 'akademija') {
    if (!isSiteKey(site) || !isLocale(locale)) notFound();
    const published = await publishedTrainingCount(site);
    if (published > 0) {
      return <Catalogue site={site} locale={locale} query={await searchParams} />;
    }
  }

  return renderPage({ site, locale, slug: 'pocetna' });
}
