import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Questionnaire } from '@/components/forms/questionnaire';
import { FocusShell } from '@/components/shell/focus-shell';
import { asksFor } from '@/lib/forms/asks';
import { LEAD_KIND_META, isLeadKind, type LeadKind } from '@/lib/forms/kinds';
import { isEntityKind, type EntityKind } from '@/lib/forms/schemas';
import { isLocale } from '@/lib/i18n/locales';
import { localePath, privacyUrl } from '@/lib/i18n/paths';
import { keptMonths, whatsApp } from '@/lib/payload/queries';
import { requireRoute, serves } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey, siteOrigin } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * The front door. Everything that would otherwise be "get in touch" ends
 * here, because an answer is only worth having if the question came with
 * the figures.
 *
 * The entry point decides the kind: /upitnik?kind=prelazak from the
 * switching page, ?kind=diagnostics from consulting, and plain /upitnik is
 * an intake. The steps are the same either way; what differs is where the
 * lead is filed and what the office expects to find attached.
 *
 * The page has no navigation and no footer. A visitor three fields in is
 * not looking for the blog, and every link is a way to lose what they have
 * typed. The wordmark still leads home.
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
  const t = await getTranslations('intake');
  const kind = presetKind(first(query.kind));
  // Za preduzetnike opens the form already knowing who is filling it in, so
  // the first step is a confirmation rather than a question.
  const entity = presetEntity(first(query.entity));

  return (
    <FocusShell note={t('kept')} className="bg-surface-sunken">
      <Questionnaire
        kind={kind}
        site={site}
        whatsapp={await whatsApp()}
        keptMonths={await keptMonths()}
        locale={locale}
        asks={asksFor(kind)}
        privacyHref={privacyUrl(site)}
        accountHref={localePath('/nalog/upiti', locale)}
        sourceUrl={`${siteOrigin(site)}${localePath('/upitnik', locale)}`}
        entity={entity}
        asked={(first(query.pitanje) ?? '').trim().slice(0, 400)}
      />
    </FocusShell>
  );
}

/**
 * Only a kind that is actually this questionnaire may be preset, and only
 * one belonging to this host: `?kind=` comes from a link and a link can say
 * anything.
 */
function presetKind(asked: string | undefined): LeadKind {
  if (!isLeadKind(asked)) return 'intake';
  const meta = LEAD_KIND_META[asked];
  return meta.shape === 'questionnaire' && meta.site === 'www' ? asked : 'intake';
}

/** `?entity=` comes from a link too, so only a value we know is honoured. */
function presetEntity(asked: string | undefined): EntityKind {
  return isEntityKind(asked) ? asked : 'doo';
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
