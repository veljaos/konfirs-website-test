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
}

/** Summaries for everyone; the body is behind the subscription, and says so. */
export function KbList({ eyebrow, heading, intro, entries, locale, labels, anchor }: KbListProps) {
  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <ul className="flex flex-col">
        {entries.map((entry) => (
          <li key={entry.id} className="border-b border-border py-6 last:border-0">
            <p className="flex flex-wrap items-center gap-3 text-xs text-ink-body">
              <span>{formatDate(entry.date, locale)}</span>
              <span>{entry.source}</span>
              <Badge tone="accent">
                <Lock className="me-1 size-3" aria-hidden />
                {labels.needsSubscription}
              </Badge>
            </p>
            <CardTitle level={heading ? 3 : 2} className="mt-2 text-lg">
              <a
                href={localePath(`/baza-znanja/${entry.slug}`, locale)}
                className="hover:text-accent-text"
              >
                {entry.title}
              </a>
            </CardTitle>
            <p className="mt-2 measure text-sm text-ink-body">{entry.summary}</p>
            {entry.topics?.length ? (
              <p className="mt-3 flex flex-wrap gap-2">
                {entry.topics.map((topic) => (
                  <Badge key={topic.topic}>{topic.topic}</Badge>
                ))}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}
