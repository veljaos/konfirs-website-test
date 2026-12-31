import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { JsonLdScript } from '@/components/seo/json-ld';
import { PageTitle } from '@/components/sections/page-title';
import { Section } from '@/components/sections/section';
import { LegalPage, legalInForce } from '@/components/legal/legal-page';
import { isLegalKey } from '@/lib/legal/documents';
import { RenderBlocks } from './render-blocks';
import { movedOrNotFound } from '@/lib/redirects';
import { applyScript } from '@/lib/i18n/script';
import { keepToLanguage, localePaths } from '@/lib/i18n/available';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { pageBySlug, keptMonths, whatsApp } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import {
  aboutJsonLd,
  faqJsonLd,
  firmJsonLd,
  serviceJsonLd,
  softwareJsonLd,
  websiteJsonLd,
  type JsonLd,
} from '@/lib/seo/json-ld';
import { firmData, firmWords } from '@/lib/seo/firm';
import { people } from '@/lib/memberships';
import { byName } from '@/lib/people';
import { Beside } from '@/components/content/related-pages';
import { isCentred } from '@/lib/centred';
import { Trail } from '@/components/content/trail';
import { isSiteKey, siteConfig, type SiteKey } from '@/lib/site';
import { languageTag, pageMetadata, pageUrl } from '@/lib/seo/metadata';
import { demoPageRedirects, enquiryPath } from '@/lib/liro';
import { getTranslations } from 'next-intl/server';
import { draftMode } from 'next/headers';
import { publicRows } from '@/lib/blocks/placeholders';

/** The pages that offer a service somebody can ask for. */
const SERVICE_PAGES: Partial<Record<SiteKey, string[]>> = {
  www: [
    '/racunovodstvo',
    '/racunovodstvo-za-it',
    '/za-preduzetnike',
    '/administracija',
    '/osnivanje-firme',
    '/prelazak',
    '/predaja-kancelarije',
    '/konsalting',
    '/konsalting/dijagnostika',
    '/konsalting/jedno-pitanje',
    '/likvidacija',
    '/saradnja',
  ],
  intelligence: ['/finansijski-direktor', '/jedno-pitanje'],
  insights: ['/probni-izvestaj'],
};

const rowsHero = (page: unknown): unknown =>
  (page as { blocks?: Record<string, unknown>[] }).blocks?.find(
    (one) => typeof one.lead === 'string' && one.lead,
  )?.lead;

/** The rows of a list inside the first section of one kind. */
function rowsOf(page: unknown, blockType: string, list: string): Record<string, unknown>[] {
  const blocks = (page as { blocks?: Record<string, unknown>[] }).blocks ?? [];
  const rows = blocks.find((one) => one.blockType === blockType)?.[list];
  return Array.isArray(rows) ? (rows as Record<string, unknown>[]) : [];
}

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
    return movedOrNotFound(site, locale, `/${slug}`);
  }

  await keepToLanguage(site, locale, slug && slug !== 'pocetna' ? `/${slug}` : '/');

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

  const path = isHome ? '/' : `/${slug}`;
  const title = String(page.title ?? '');
  const url = pageUrl(path, site, locale, script);
  // Its Serbian address: what kind of page it is does not change with the
  // language it is read in.
  const serbian = (await localePaths(site, locale, path)).sr ?? path;

  /** What this page is, for a search engine: the firm, a service, the people. */
  const aboutThePage = async (): Promise<JsonLd[]> => {
    const about = String(
      (page.seo as { description?: string } | null | undefined)?.description ?? blurb(site),
    );
    const firm = async () =>
      firmData(applyScript((await firmWords(locale)) ?? blurb('www'), locale, script));
    if (isHome) {
      return [
        websiteJsonLd(site, { description: blurb(site) }),
        firmJsonLd(await firm()),
        ...(site === 'liro' ? [softwareJsonLd({ description: about, url })] : []),
        ...(site === 'insights' || site === 'intelligence'
          ? [serviceJsonLd({ name: siteConfig(site).name, description: about, url })]
          : []),
      ];
    }
    if (site === 'www' && serbian === '/kontakt') return [firmJsonLd(await firm())];
    if (site === 'www' && serbian === '/o-nama') {
      const known = await people(locale);
      // The keys come from the page as it is stored, the words as it is read.
      const stored = rowsOf(document, 'teamSection', 'people');
      const named = rowsOf(page, 'teamSection', 'people').map((one, index) => ({
        name: String(stored[index]?.name ?? one.name),
        shown: String(one.name),
        title: one.role ? String(one.role) : null,
        number: known.get(byName(String(stored[index]?.name ?? one.name)))?.number ?? null,
      }));
      return [
        firmJsonLd(await firm()),
        aboutJsonLd({
          name: title,
          description: about,
          url,
          inLanguage: languageTag(locale, script),
          people: named,
        }),
      ];
    }
    return SERVICE_PAGES[site]?.includes(serbian)
      ? [serviceJsonLd({ name: title, description: about, url })]
      : [];
  };

  // A confirmed legal text is drawn from its version, with its number and
  // date. The page stays under it for the sitemap, the search and the links.
  const legalKey = site === 'www' && slug.startsWith('pravno/') ? slug.slice(7) : '';
  const confirmed = isLegalKey(legalKey) ? await legalInForce(legalKey) : null;
  if (confirmed) {
    return (
      <>
        <Trail site={site} locale={locale} path={path} title={title} />
        <LegalPage document={confirmed} locale={locale} />
      </>
    );
  }

  return (
    <>
      <JsonLdScript data={[...(await aboutThePage()), faqJsonLd(faqItems)]} />
      <Trail site={site} locale={locale} path={path} title={title} />
      {ownsTitle ? null : <PageTitle title={title} />}
      <RenderBlocks
        blocks={blocks}
        context={{ site, locale, query, centred: isCentred(serbian) }}
      />
      {/* From the setting, so the page and the job cannot disagree. */}
      {slug === PRIVACY_SLUG ? (
        <Section spacing="tight">
          <div className="prose-konfirs">
            <h2>{legal('inquiriesHeading')}</h2>
            <p>{legal('inquiries', { months: await keptMonths() })}</p>
          </div>
        </Section>
      ) : null}
      {/* The privacy page says what WhatsApp gets, on the day it is offered. */}
      {slug === PRIVACY_SLUG && (await whatsApp()) ? (
        <Section spacing="tight">
          <div className="prose-konfirs">
            <h2>{legal('whatsappHeading')}</h2>
            <p>{legal('whatsapp')}</p>
          </div>
        </Section>
      ) : null}
      {isHome ? null : (
        <Beside row={page as Record<string, unknown>} site={site} locale={locale} path={serbian} />
      )}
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
  return pageMetadata({
    site: site as SiteKey,
    locale: locale as Locale,
    path: here,
    title: String(document.title ?? ''),
    // Its own first sentence rather than one line said of the whole site.
    description: String(rowsHero(document) ?? '') || null,
    seo: document.seo as Record<string, unknown> | undefined,
  });
}
