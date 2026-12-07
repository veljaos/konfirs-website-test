import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLdScript } from '@/components/seo/json-ld';
import { PageTitle } from '@/components/sections/page-title';
import { RenderBlocks } from './render-blocks';
import { applyScript } from '@/lib/i18n/script';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { pageBySlug, siteSettings } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { faqJsonLd, hostJsonLd } from '@/lib/seo/json-ld';
import { isSiteKey, siteConfig, type SiteKey } from '@/lib/site';
import { pageMetadata } from '@/lib/seo/metadata';
import { getTranslations } from 'next-intl/server';

/**
 * A marketing page: find the `pages` document for this host and slug, render
 * its sections, and emit the structured data the sections themselves imply.
 * Nothing about any particular page is in code.
 */
export async function renderPage({
  site,
  locale,
  slug,
}: {
  site: string;
  locale: string;
  slug: string;
}) {
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  const { script } = await requestContext();

  const document = await pageBySlug(site, slug || 'pocetna', locale);
  if (!document) notFound();

  const page = applyScript(document, locale, script) as Record<string, unknown>;
  const blocks = (page.blocks ?? []) as (Record<string, unknown> & { blockType: string })[];

  const faqItems = blocks
    .filter((block) => block.blockType === 'faq' && block.emitJsonLd !== false)
    .flatMap((block) => (Array.isArray(block.items) ? block.items : []))
    .map((item) => item as { question: string; answer: string });

  const pricingFaq = blocks
    .filter((block) => block.blockType === 'pricing')
    .flatMap((block) => (Array.isArray(block.faq) ? block.faq : []))
    .map((item) => item as { question: string; answer: string });

  const settings = (await siteSettings(site, locale)) as {
    contact?: { email?: string } | null;
  } | null;
  const config = siteConfig(site);
  const blurb = await getTranslations({ locale, namespace: 'siteBlurb' });

  const isHome = !slug || slug === 'pocetna';

  // A page with no hero has no h1 of its own, and every page needs exactly
  // one. The document's title becomes it.
  const hasHero = blocks.some((block) => block.blockType === 'hero');

  return (
    <>
      <JsonLdScript
        data={[
          ...(isHome
            ? hostJsonLd(site, {
                contactEmail: settings?.contact?.email ?? 'office@konfirs.com',
                name: config.name,
                description: blurb(site),
              })
            : []),
          faqJsonLd([...faqItems, ...pricingFaq]),
        ]}
      />
      {hasHero ? null : <PageTitle title={String(page.title ?? '')} />}
      <RenderBlocks blocks={blocks} context={{ site, locale }} />
    </>
  );
}

/** Metadata for a page rendered from blocks. */
export async function generatePageMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug?: string[] }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) return {};
  const path = slug?.length ? slug.join('/') : 'pocetna';
  const document = await pageBySlug(site, path, locale);
  if (!document) return {};

  return pageMetadata({
    site: site as SiteKey,
    locale: locale as Locale,
    path: slug?.length ? `/${slug.join('/')}` : '/',
    title: String(document.title ?? ''),
    seo: document.seo as Record<string, unknown> | undefined,
  });
}
