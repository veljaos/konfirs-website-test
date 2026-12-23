import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { JsonLdScript } from '@/components/seo/json-ld';
import { PageTitle } from '@/components/sections/page-title';
import { Section } from '@/components/sections/section';
import { RenderBlocks } from './render-blocks';
import { redirectFor } from '@/lib/redirects';
import { applyScript } from '@/lib/i18n/script';
import { localePaths } from '@/lib/i18n/available';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { pageBySlug, siteSettings, whatsApp } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { faqJsonLd, hostJsonLd } from '@/lib/seo/json-ld';
import { isSiteKey, siteConfig, type SiteKey } from '@/lib/site';
import { pageMetadata } from '@/lib/seo/metadata';
import { demoPageRedirects, enquiryPath } from '@/lib/liro';
import { getTranslations } from 'next-intl/server';
import { draftMode } from 'next/headers';
import { publicRows } from '@/lib/blocks/placeholders';

const PRIVACY_SLUG = 'pravno/obrada-podataka-o-licnosti';

/**
 * A marketing page: find the `pages` document for this host and slug, render
 * its sections, and emit the structured data the sections themselves imply.
 * Nothing about any particular page is in code.
 */
export async function renderPage({
  site,
  locale,
  slug,
  query,
}: {
  site: string;
  locale: string;
  slug: string;
  /** The address's query, for a section that is filtered by one. */
  query?: Record<string, string | string[] | undefined>;
}) {
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  const { script } = await requestContext();

  // While there is no public demo, `/demo` has nothing to show: it takes the
  // visitor to the written enquiry instead of describing a demo they cannot
  // open. The address keeps working, and starts showing the demo the day the
  // variable is set.
  if (demoPageRedirects(site, slug)) redirect(enquiryPath(locale));

  const document = await pageBySlug(site, slug || 'pocetna', locale);
  if (!document) {
    // Before the 404: an address an editor has retired in Admin →
    // Preusmerenja. The collection existed and nothing read it, so a row
    // typed there did nothing at all. A permanent redirect (308, the
    // method-preserving twin of 301) is what Next issues, and for a page
    // somebody opens it is read the same way by a browser and by a search
    // engine.
    const moved = await redirectFor(site, `/${slug}`);
    if (moved) permanentRedirect(moved);
    notFound();
  }

  // A page nobody has translated still answers in the other language,
  // because Payload falls back field by field. What the reader then gets is
  // Serbian under an English address: a second address for one page, which
  // the language switch does not even offer. So the address takes them to
  // the language the page is written in, rather than pretending.
  if (locale !== DEFAULT_LOCALE) {
    const here = slug && slug !== 'pocetna' ? `/${slug}` : '/';
    const written = await localePaths(site, locale, here);
    if (written[locale] === undefined) {
      redirect(localePath(written[DEFAULT_LOCALE] ?? here, DEFAULT_LOCALE));
    }
  }

  const page = applyScript(document, locale, script) as Record<string, unknown>;
  const blocks = (page.blocks ?? []) as (Record<string, unknown> & { blockType: string })[];

  /*
   * The questions and answers a search engine is told about.
   *
   * A question whose answer is still a placeholder is left out, the same as
   * it is left out of the page. It used to go in regardless, which meant
   * "[PLACEHOLDER] Veljko piše..." was handed to Google as the answer to a
   * real question, on a page where no visitor could read it.
   */
  const { isEnabled: preview } = await draftMode();
  const faqItems = publicRows(
    blocks
      .filter((block) => block.blockType === 'faq' && block.emitJsonLd !== false)
      .flatMap((block) => (Array.isArray(block.items) ? block.items : []))
      .map((item) => item as { question: string; answer: string }),
    preview,
  );

  const settings = (await siteSettings(site, locale)) as {
    contact?: { email?: string } | null;
  } | null;
  const config = siteConfig(site);
  const blurb = await getTranslations({ locale, namespace: 'siteBlurb' });

  const legal = await getTranslations({ locale, namespace: 'legal' });

  const isHome = !slug || slug === 'pocetna';

  /*
   * Every page needs exactly one h1. A hero band carries it, and so does a
   * report example when the page opens with one, because on Insights the
   * example is the page's own heading. Any other page has none of its own,
   * and the document's title becomes it.
   */
  const ownsTitle =
    blocks.some((block) => block.blockType === 'heroBand') ||
    blocks[0]?.blockType === 'reportExample';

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
          faqJsonLd(faqItems),
        ]}
      />
      {ownsTitle ? null : <PageTitle title={String(page.title ?? '')} />}
      <RenderBlocks blocks={blocks} context={{ site, locale, query }} />
      {/* The privacy page says what WhatsApp gets, on the day it is offered. */}
      {slug === PRIVACY_SLUG && (await whatsApp()) ? (
        <Section spacing="tight">
          <div className="prose-konfirs">
            <h2>{legal('whatsappHeading')}</h2>
            <p>{legal('whatsapp')}</p>
          </div>
        </Section>
      ) : null}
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

  const here = slug?.length ? `/${slug.join('/')}` : '/';
  // The address this page has in each language. A translated page usually
  // has a translated slug, and an hreflang built by putting `/en` in front
  // of the Serbian one sends a search engine to a page that is not there.
  const paths = await localePaths(site as SiteKey, locale as Locale, here);

  return pageMetadata({
    site: site as SiteKey,
    locale: locale as Locale,
    path: here,
    paths,
    title: String(document.title ?? ''),
    seo: document.seo as Record<string, unknown> | undefined,
  });
}
