import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { applyScript } from '@/lib/i18n/script';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import { firstStart, listTrainings } from '@/lib/academy/data';
import { formatDay } from '@/lib/i18n/format';
import { today } from '@/lib/time/day';
import type { SiteKey } from '@/lib/site';
import { requestContext } from '@/lib/request-context';
import { TrainingCards } from './training-cards';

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

  if (!trainings.length) {
    return kind || pricing || startingSoon ? (
      <Alert tone="info" title={t('empty')} />
    ) : (
      <Alert tone="info" title={t('firstTrainingsSoon')}>
        <p>{t('waitlistNext')}</p>
      </Alert>
    );
  }

  // The day is the one written on a training. A sentence that promises one
  // of its own is a promise nobody keeps up to date.
  const first = firstStart(rows, today());
  return (
    <>
      {first ? (
        <p className="text-ink-body mb-6">
          {t('firstTrainings', { date: formatDay(first, locale) })}
        </p>
      ) : null}
      <TrainingCards trainings={trainings} locale={locale} />
    </>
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
