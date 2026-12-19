import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { applyScript } from '@/lib/i18n/script';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import { listTrainings } from '@/lib/academy/data';
import { documentKindOf, instructorName } from '@/lib/academy/model';
import type { SiteKey } from '@/lib/site';
import { requestContext } from '@/lib/request-context';
import { TrainingCard, type TrainingCardData } from './training-card';

/**
 * A grid of trainings, with no filters: the catalogue's cards on any page.
 *
 * The catalogue itself is a page with filters and an address per filter. This
 * is the same cards without any of that, for the Akademija home, where the
 * point is that somebody sees a course without clicking first.
 */
export async function TrainingGrid({
  site,
  locale,
  count = 6,
  kind = null,
  pricing = null,
  startingSoon = false,
}: {
  site: SiteKey;
  locale: Locale;
  count?: number;
  kind?: string | null;
  pricing?: 'free' | 'paid' | null;
  startingSoon?: boolean;
}) {
  const t = await getTranslations('academy');
  const { script } = await requestContext();

  const rows = await listTrainings({ site, locale, filter: { kind, pricing, startingSoon } });
  const trainings = (applyScript(rows, locale, script) as Record<string, unknown>[]).slice(
    0,
    count,
  );

  if (!trainings.length) return <Alert tone="info" title={t('empty')} />;

  const kindLabel = (value: string) =>
    value === 'obuka' ? t('kindObuka') : value === 'seminar' ? t('kindSeminar') : t('kindKurs');
  const audienceLabel = (value: string) =>
    value === 'accountants'
      ? t('audienceAccountants')
      : value === 'everyone'
        ? t('audienceEveryone')
        : t('audienceOwners');

  return (
    <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {trainings.map((row) => {
        const training: TrainingCardData = {
          slug: String(row.slug ?? ''),
          title: String(row.title ?? ''),
          summary: String(row.summary ?? ''),
          kind: String(row.kind ?? 'kurs'),
          audience: String(row.audience ?? 'owners'),
          format: String(row.format ?? 'self-paced'),
          pricing: String(row.pricing ?? 'free'),
          priceNet: typeof row.priceNet === 'number' ? row.priceNet : null,
          startsOn: typeof row.startsOn === 'string' ? row.startsOn : null,
          hours: typeof row.hours === 'number' ? row.hours : null,
          documentKind: String(row.documentKind ?? 'none'),
          sample: row.sample === true,
          instructor: instructorName(row.instructor),
        };
        return (
          <TrainingCard
            key={training.slug}
            training={training}
            locale={locale}
            labels={{
              kind: kindLabel(training.kind),
              more: t('moreAbout'),
              audience: audienceLabel(training.audience),
              free: t('priceFree'),
              startsOn: (date) => t('startsOn', { date }),
              selfPaced: t('selfPaced'),
              hours: (hours) => t('hours', { count: hours }),
              document:
                documentKindOf(training.documentKind) === 'sertifikat'
                  ? t('documentSertifikat')
                  : null,
              sample: t('sample'),
              priceNet: (amount) => t('priceNet', { amount }),
              priceOpen: t('priceOpen'),
              instructor: t('instructor'),
            }}
          />
        );
      })}
    </ul>
  );
}

/** "Pogledajte sve obuke", with the arrow every other list link has. */
export function MoreTrainings({ label, locale }: { label: string; locale: Locale }) {
  return (
    <p className="mt-8">
      <Link
        href={localePath('/kursevi', locale)}
        className="text-accent-text inline-flex items-center gap-1 font-medium hover:underline"
      >
        {label}
        <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
      </Link>
    </p>
  );
}
