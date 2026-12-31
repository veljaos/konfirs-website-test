import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Amount, TrialMark, type PriceLabels } from '@/components/prices/price';
import { Badge } from '@/components/ui/badge';
import type { PriceWords } from '@/lib/prices/words';
import { formatDate } from '@/lib/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import { calendarDay, dayStart } from '@/lib/time/day';

export interface TrainingCardData {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  audience: string;
  format: string;
  free: boolean;
  price: PriceWords | null;
  startsOn: string | null;
  hours: number | null;
  sample: boolean;
  /** Who teaches it, when a predavač is set. */
  instructor?: string | null;
}

/**
 * One training in the catalogue.
 *
 * It says the four things somebody decides on: what kind of thing it is, when
 * it starts, what it costs, and whether there is a document at the end. A
 * seeded example carries a "primer" badge so that nobody takes it for a real
 * training that is open for enrolment.
 */
export function TrainingCard({
  training,
  locale,
  labels,
}: {
  training: TrainingCardData;
  locale: Locale;
  labels: {
    kind: string;
    /** "Detaljnije", beside the price. */
    more: string;
    audience: string;
    free: string;
    startsOn: (date: string) => string;
    selfPaced: string;
    noDateYet: string;
    hours: (count: number) => string;
    document: string | null;
    sample: string;
    prices: PriceLabels;
    priceOpen: string;
    /** "Predavač", read out before the name for a screen reader. */
    instructor?: string;
  };
}) {
  const day = training.startsOn ? calendarDay(training.startsOn) : null;

  return (
    <li className="border-border bg-surface depth-rest depth-hover flex flex-col rounded-lg border p-6 transition-[box-shadow,background-color] hover:bg-surface-raised">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{labels.kind}</Badge>
        <Badge tone="neutral">{labels.audience}</Badge>
        {training.sample ? <Badge tone="warning">{labels.sample}</Badge> : null}
      </div>

      <h3 className="mt-3 text-xl">
        <Link
          href={`/kursevi/${training.slug}`}
          hrefLang={locale === DEFAULT_LOCALE ? undefined : 'sr'}
          className="underline-offset-4 hover:underline"
        >
          {training.title}
        </Link>
      </h3>
      <p className="text-ink-body mt-2 flex-1">{training.summary}</p>

      {/*
       * The four facts on one line, separated the way a caption is, not as
       * four rows of a list. A card that stacks "Svojim tempom", the
       * lecturer, the hours and the document under each other is four lines
       * tall before it has said anything, and the eye reads it as content
       * rather than as the label it is.
       */}
      <dl className="text-small text-ink-muted mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
        <Meta label={labels.selfPaced}>
          {training.format === 'cohort' && day
            ? labels.startsOn(formatDate(dayStart(day).toISOString(), locale))
            : training.format === 'cohort'
              ? labels.noDateYet
              : labels.selfPaced}
        </Meta>
        {training.instructor ? (
          <Meta label={labels.instructor ?? ''} divider>
            {training.instructor}
          </Meta>
        ) : null}
        {training.hours ? (
          <Meta label="h" divider>
            {labels.hours(training.hours)}
          </Meta>
        ) : null}
        {labels.document ? (
          <Meta label={labels.document} divider>
            {labels.document}
          </Meta>
        ) : null}
      </dl>

      {/* A rule, then the price and the way in: the two things a reader
          came to the card for, at the bottom where they expect them. */}
      <div className="border-border mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4">
        <p className="flex flex-wrap items-baseline gap-2 font-medium">
          {training.free ? (
            labels.free
          ) : training.price?.amount ? (
            <>
              <Amount value={training.price.regular} labels={labels.prices} />
              {training.price.trial ? <TrialMark>{labels.prices.trial}</TrialMark> : null}
            </>
          ) : (
            labels.priceOpen
          )}
        </p>
        <Link
          href={`/kursevi/${training.slug}`}
          className="text-accent inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
          tabIndex={-1}
          aria-hidden
        >
          {labels.more}
          <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
        </Link>
      </div>
    </li>
  );
}

/**
 * One fact in the card's caption line.
 *
 * The label is for a screen reader only: a sighted reader knows that
 * "2 časa" is hours without being told, and a reader who cannot see the
 * card needs to be.
 */
function Meta({
  label,
  divider,
  children,
}: {
  label: string;
  divider?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      {divider ? (
        <span aria-hidden className="text-ink-muted/50">
          ·
        </span>
      ) : null}
      <dt className="sr-only">{label}</dt>
      <dd>{children}</dd>
    </>
  );
}
