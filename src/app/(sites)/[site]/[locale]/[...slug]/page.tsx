import { renderPage } from '@/components/blocks/render-page';

export { generatePageMetadata as generateMetadata } from '@/components/blocks/render-page';

/**
 * Any marketing page: the slug is looked up in `pages` and its sections are
 * rendered. Pages written in code (the account area, search, the blog
 * templates) are real routes and take precedence over this one.
 */
export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string[] }>;
}) {
  const { site, locale, slug } = await params;
  return renderPage({ site, locale, slug: slug.join('/') });
}
