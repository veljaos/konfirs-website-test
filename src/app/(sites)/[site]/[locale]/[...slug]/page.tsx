import { renderPage } from '@/components/blocks/render-page';

export { generatePageMetadata as generateMetadata } from '@/components/blocks/render-page';

/**
 * Any marketing page: the slug is looked up in `pages` and its sections are
 * rendered. Pages written in code (the account area, search, the blog
 * templates) are real routes and take precedence over this one.
 */
export default async function CatchAllPage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string; slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale, slug } = await params;
  // The query goes through to the sections: a library's category is an
  // address, not client state, so the block has to be able to read it.
  const query = await searchParams;
  return renderPage({ site, locale, slug: slug.join('/'), query });
}
