import { CardTitle } from './card-title';
import { Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Section, SectionHeading } from './section';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

export interface KbEntry {
  id: string | number;
  title: string;
  slug: string;
  /** Empty while nobody has confirmed the act; the date goes with it. */
  source: string;
  date: string;
  summary: string;
  topics?: { topic: string }[] | null;
}

export interface KbListProps {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  entries: KbEntry[];
  locale: Locale;
  labels: { needsSubscription: string };
  anchor?: string | null;
  centred?: boolean;
}

/**
 * Summaries for everyone; the body is behind the subscription, and says so.
 *
 * Cards rather than a list of rules, the same shape as the blog's, because a
 * reader scanning for the one that answers their question reads a card and
 * skips a row.
 */
export function KbList({
  eyebrow,
  heading,
  intro,
  entries,
  locale,
  labels,
  anchor,
  centred,
}: KbListProps) {
  return (
    <Section anchor={anchor}>
      <SectionHeading
        eyebrow={eyebrow}
        heading={heading}
        intro={intro}
        align={centred ? 'center' : 'start'}
      />
      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="border-border bg-surface flex flex-col rounded-[var(--radius)] depth-rest depth-hover border p-5 transition-shadow"
          >
            {entry.source ? (
              <p className="text-ink-body flex flex-wrap items-center gap-2 text-xs">
                <span>{formatDate(entry.date, locale)}</span>
                <span>·</span>
                <span>{entry.source}</span>
              </p>
            ) : null}
            <CardTitle level={heading ? 3 : 2} className="mt-2 text-lg">
              <a
                href={localePath(`/baza-znanja/${entry.slug}`, locale)}
                className="hover:text-accent-text"
              >
                {entry.title}
              </a>
            </CardTitle>
            <p className="text-ink-body mt-2 line-clamp-3 text-sm">{entry.summary}</p>
            {entry.topics?.length ? (
              <p className="mt-3 flex flex-wrap gap-2">
                {entry.topics.map((topic) => (
                  <Badge key={topic.topic}>{topic.topic}</Badge>
                ))}
              </p>
            ) : null}
            <p className="mt-auto pt-4">
              <Badge tone="accent">
                <Lock className="me-1 size-3" aria-hidden />
                {labels.needsSubscription}
              </Badge>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
