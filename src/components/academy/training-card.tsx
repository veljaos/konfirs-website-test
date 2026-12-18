import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatMoneyWhole } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';
import { calendarDay, dayStart } from '@/lib/time/day';

export interface TrainingCardData {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  audience: string;
  format: string;
  pricing: string;
  priceNet: number | null;
  startsOn: string | null;
  hours: number | null;
  documentKind: string;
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
    audience: string;
    free: string;
    startsOn: (date: string) => string;
    selfPaced: string;
    hours: (count: number) => string;
    document: string | null;
    sample: string;
    priceNet: (amount: string) => string;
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
          href={localePath(`/kursevi/${training.slug}`, locale)}
          className="underline-offset-4 hover:underline"
        >
          {training.title}
        </Link>
      </h3>
      <p className="text-ink-body mt-2 flex-1">{training.summary}</p>

      <dl className="text-small text-ink-body mt-4 flex flex-col gap-1">
        <div className="flex gap-2">
          <dt className="sr-only">{labels.selfPaced}</dt>
          <dd>
            {training.format === 'cohort' && day
              ? labels.startsOn(formatDate(dayStart(day).toISOString(), locale))
              : labels.selfPaced}
          </dd>
        </div>
        {training.instructor ? (
          <div className="flex gap-2">
            <dt className="sr-only">{labels.instructor ?? ''}</dt>
            <dd>{training.instructor}</dd>
          </div>
        ) : null}
        {training.hours ? (
          <div className="flex gap-2">
            <dt className="sr-only">h</dt>
            <dd>{labels.hours(training.hours)}</dd>
          </div>
        ) : null}
        {labels.document ? (
          <div className="flex gap-2">
            <dt className="sr-only">{labels.document}</dt>
            <dd>{labels.document}</dd>
          </div>
        ) : null}
      </dl>

      <p className="mt-4 font-medium">
        {training.pricing === 'free'
          ? labels.free
          : typeof training.priceNet === 'number' && training.priceNet > 0
            ? labels.priceNet(formatMoneyWhole(training.priceNet, locale))
            : labels.priceOpen}
      </p>
    </li>
  );
}
