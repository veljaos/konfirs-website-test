import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Amount, Price, priceLabels, TrialMark } from '@/components/prices/price';
import type { CoursePrices } from '@/lib/academy/course-price';
import type { PricePrinter } from '@/lib/prices/words';

/**
 * What a training costs: one place, then what changes with more of them.
 *
 * The lines under the price are there only when somebody typed them in the
 * admin. A training with one price says one price.
 */
export async function CoursePriceLines({
  prices,
  print,
  enquiryHref,
}: {
  prices: CoursePrices;
  print: PricePrinter;
  enquiryHref: string;
}) {
  const t = await getTranslations();
  const labels = priceLabels(t as never);
  const lines = [
    ...prices.steps.map((step) => ({
      key: `od-${String(step.from)}`,
      name: t('prices.fromPlaces', { count: step.from }),
      note: t('prices.perPlace'),
      words: print.view(step.price),
    })),
    ...(prices.group
      ? [
          {
            key: 'grupa',
            name: t('prices.group', { count: prices.group.upTo ?? 0 }),
            note: null,
            words: print.view(prices.group),
          },
        ]
      : []),
    ...(prices.onsite
      ? [
          {
            key: 'kod-vas',
            name: prices.onsite.upTo
              ? t('prices.onsiteUpTo', { count: prices.onsite.upTo })
              : t('prices.onsite'),
            note: null,
            words: print.view(prices.onsite),
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <Price price={print.view(prices.price)} labels={labels} size="sm" />
      {lines.length ? (
        <dl className="border-border flex flex-col gap-3 border-t pt-4 text-sm" data-price-lines>
          {lines.map((line) => (
            <div key={line.key} data-line={line.key}>
              <dt className="text-ink-body">{line.name}</dt>
              <dd className="text-ink tabular-nums">
                <Amount value={line.words.regular} labels={labels} />
                {line.note ? <span className="text-ink-muted"> {line.note}</span> : null}{' '}
                {line.words.trial && !prices.price.trial ? (
                  <TrialMark>{labels.trial}</TrialMark>
                ) : null}
                {line.words.client ? (
                  <span className="text-ink-body block">
                    {labels.client} <Amount value={line.words.client} labels={labels} />
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {prices.onsite ? (
        <p className="text-sm">
          <Link href={enquiryHref} className="text-accent-text underline underline-offset-4">
            {t('prices.onsiteEnquire')}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
