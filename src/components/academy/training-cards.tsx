import { getTranslations } from 'next-intl/server';
import { coursePrices } from '@/lib/academy/course-price';
import { documentKindOf, instructorName } from '@/lib/academy/model';
import { billingDetails } from '@/lib/commerce/billing';
import type { Locale } from '@/lib/i18n/locales';
import { pricePrinter } from '@/lib/prices/words';
import { priceLabels } from '@/components/prices/price';
import { TrainingCard, type TrainingCardData } from './training-card';

type Row = Record<string, unknown>;

/** The trainings as cards, the same on the catalogue and on the home page. */
export async function TrainingCards({
  trainings,
  locale,
  className,
}: {
  trainings: Row[];
  locale: Locale;
  className?: string;
}) {
  const t = await getTranslations('academy');
  const all = await getTranslations();
  const billing = await billingDetails();
  const print = pricePrinter(all as never, locale, billing.vatRegistered === true);
  const prices = await Promise.all(trainings.map((row) => coursePrices(row.id as number)));

  const kindLabel = (value: string) =>
    value === 'obuka' ? t('kindObuka') : value === 'seminar' ? t('kindSeminar') : t('kindKurs');
  const audienceLabel = (value: string) =>
    value === 'accountants'
      ? t('audienceAccountants')
      : value === 'everyone'
        ? t('audienceEveryone')
        : t('audienceOwners');

  return (
    <ul className={className ?? 'grid gap-6 md:grid-cols-2 xl:grid-cols-3'}>
      {trainings.map((row, index) => {
        const training: TrainingCardData = {
          slug: String(row.slug ?? ''),
          title: String(row.title ?? ''),
          summary: String(row.summary ?? ''),
          kind: String(row.kind ?? 'kurs'),
          audience: String(row.audience ?? 'owners'),
          format: String(row.format ?? 'self-paced'),
          free: String(row.pricing ?? 'free') === 'free',
          price: prices[index] ? print.view(prices[index].price) : null,
          startsOn: typeof row.startsOn === 'string' ? row.startsOn : null,
          hours: typeof row.hours === 'number' ? row.hours : null,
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
              noDateYet: t('noDateYet'),
              hours: (hours) => t('hours', { count: hours }),
              document:
                documentKindOf(row.documentKind) === 'sertifikat' ? t('documentSertifikat') : null,
              sample: t('sample'),
              prices: priceLabels(all as never),
              priceOpen: t('priceOpen'),
              instructor: t('instructor'),
            }}
          />
        );
      })}
    </ul>
  );
}
