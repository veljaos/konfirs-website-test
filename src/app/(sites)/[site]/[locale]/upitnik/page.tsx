import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Questionnaire } from '@/components/forms/questionnaire';
import type { UploadAsk } from '@/components/forms/file-drop';
import { LEAD_KIND_META, isLeadKind, type LeadKind } from '@/lib/forms/kinds';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { listByCollection } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey, siteOrigin } from '@/lib/site';

export const revalidate = 3600;

/** The things the office asks for by name. The values are `privateUploads.askedFor`. */
const ASKS = ['bruto-bilans', 'bilans', 'prijave', 'ugovor', 'other'] as const;

/**
 * The front door. Everything that would otherwise be "get in touch" ends here,
 * because an answer is only worth having if the question came with the figures.
 *
 * The entry point decides the kind: /upitnik?kind=prelazak from the switching
 * page, ?kind=diagnostics from consulting, and plain /upitnik is an intake.
 * The steps are the same either way; what differs is where the lead is filed
 * and what the office expects to find attached.
 */
export default async function QuestionnairePage({
  params,
  searchParams,
}: {
  params: Promise<{ site: string; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'upitnik');

  const query = await searchParams;
  const { script } = await requestContext();
  const t = await getTranslations('intake');

  const kind = presetKind(first(query.kind));

  const industries = await listByCollection('industries', {
    locale,
    limit: 200,
    sort: 'name',
  });
  const activities = applyScript(
    industries.docs
      .map((row) => (typeof row.name === 'string' ? row.name : ''))
      .filter((name) => name !== ''),
    locale,
    script,
  );

  const asks: UploadAsk[] = ASKS.map((value) => ({
    value,
    label: t(`asks.${value}.label`),
    why: t(`asks.${value}.why`),
  }));

  return (
    <div className="section">
      <div className="container">
        <div className="measure">
          <h1>{t('title')}</h1>
          <p className="mt-4 text-lg text-muted">{t('lead')}</p>
        </div>

        <div className="mt-10 max-w-2xl">
          <Questionnaire
            kind={kind}
            site={site}
            locale={locale}
            activities={activities}
            asks={asks}
            privacyHref={localePath('/pravno/privatnost', locale)}
            sourceUrl={`${siteOrigin(site)}${localePath('/upitnik', locale)}`}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Only a kind that is actually this questionnaire may be preset, and only one
 * belonging to this host: `?kind=` comes from a link and a link can say
 * anything.
 */
function presetKind(asked: string | undefined): LeadKind {
  if (!isLeadKind(asked)) return 'intake';
  const meta = LEAD_KIND_META[asked];
  return meta.shape === 'questionnaire' && meta.site === 'www' ? asked : 'intake';
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}): Promise<Metadata> {
  const { site, locale } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'upitnik')) return {};
  const t = await getTranslations({ locale, namespace: 'intake' });

  return pageMetadata({
    site,
    locale,
    path: '/upitnik',
    title: t('title'),
    description: t('lead'),
  });
}
