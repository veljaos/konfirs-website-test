import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

export interface SeriesNeighbour {
  title: string;
  slug: string;
  seriesOrder?: number | null;
}

/**
 * Previous and next within a series. A series is read in order, so the two
 * links are the whole navigation a reader needs at the foot of a part.
 */
export function SeriesNav({
  previous,
  next,
  seriesTitle,
  seriesSlug,
  locale,
  labels,
}: {
  previous: SeriesNeighbour | null;
  next: SeriesNeighbour | null;
  seriesTitle: string;
  seriesSlug: string;
  locale: Locale;
  labels: { previous: string; next: string; seeAll: string };
}) {
  if (!previous && !next) return null;

  return (
    <nav
      aria-label={seriesTitle}
      className="grid gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-5 md:grid-cols-2"
    >
      {previous ? (
        <a
          href={localePath(`/blog/${previous.slug}`, locale)}
          className="group flex items-start gap-3 text-sm"
          rel="prev"
        >
          <ArrowLeft className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
          <span>
            <span className="block text-xs uppercase tracking-wide text-ink-body">
              {labels.previous}
            </span>
            <span className="group-hover:text-accent-text">{previous.title}</span>
          </span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a
          href={localePath(`/blog/${next.slug}`, locale)}
          className="group flex items-start justify-end gap-3 text-end text-sm md:text-end"
          rel="next"
        >
          <span>
            <span className="block text-xs uppercase tracking-wide text-ink-body">
              {labels.next}
            </span>
            <span className="group-hover:text-accent-text">{next.title}</span>
          </span>
          <ArrowRight className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
        </a>
      ) : null}
      <p className="text-xs text-ink-body md:col-span-2">
        <a
          href={localePath(`/blog/serija/${seriesSlug}`, locale)}
          className="underline underline-offset-4 hover:text-accent-text"
        >
          {labels.seeAll}: {seriesTitle}
        </a>
      </p>
    </nav>
  );
}
