import { renderPage } from '@/components/blocks/render-page';

export { generatePageMetadata as generateMetadata } from '@/components/blocks/render-page';

/** The home page of a host: the `pages` document whose slug is `pocetna`. */
export default async function HomePage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { site, locale } = await params;
  return renderPage({ site, locale, slug: 'pocetna' });
}
