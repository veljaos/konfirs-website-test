import { renderPage } from '@/components/blocks/render-page';

export { generatePageMetadata as generateMetadata } from '@/components/blocks/render-page';

/**
 * The home page of a host: the `pages` document whose slug is `pocetna`.
 *
 * Akademija used to be an exception: its home was the catalogue itself from
 * the moment a training was published. That made one list answer at two
 * addresses, and left the home wearing the written page's title and
 * description while rendering something else entirely, which is how it came
 * to say "uskoro" over a catalogue with two trainings in it. The catalogue
 * now lives at `/kursevi` alone, and this host has a written home like every
 * other, which links to it.
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  return renderPage({ site, locale, slug: 'pocetna' });
}
