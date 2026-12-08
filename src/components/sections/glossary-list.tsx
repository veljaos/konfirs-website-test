import { Section, SectionHeading } from './section';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

export interface GlossaryEntry {
  id: string | number;
  term: string;
  slug: string;
  oneLiner: string;
}

export interface GlossaryListProps {
  variant?: 'alphabet' | 'compact' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  entries: GlossaryEntry[];
  locale: Locale;
  anchor?: string | null;
}

export function GlossaryList({
  variant = 'alphabet',
  eyebrow,
  heading,
  intro,
  entries,
  locale,
  anchor,
}: GlossaryListProps) {
  const grouped = new Map<string, GlossaryEntry[]>();
  for (const entry of entries) {
    const letter = entry.term.slice(0, 1).toLocaleUpperCase('sr-Latn');
    const bucket = grouped.get(letter) ?? [];
    bucket.push(entry);
    grouped.set(letter, bucket);
  }

  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

      {variant === 'compact' ? (
        <dl className="measure flex flex-col gap-5">
          {entries.map((entry) => (
            <div key={entry.id}>
              <dt className="font-medium">
                <a
                  href={localePath(`/recnik/${entry.slug}`, locale)}
                  className="hover:text-accent-text"
                >
                  {entry.term}
                </a>
              </dt>
              <dd className="text-sm text-ink-body">{entry.oneLiner}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="flex flex-col gap-10">
          {[...grouped.entries()]
            .sort(([a], [b]) => a.localeCompare(b, 'sr-Latn'))
            .map(([letter, items]) => (
              <section key={letter}>
                <h3 className="mb-4 border-b border-border pb-2 font-heading text-xl text-accent-text">
                  {letter}
                </h3>
                <dl className="grid gap-5 md:grid-cols-2">
                  {items.map((entry) => (
                    <div key={entry.id}>
                      <dt className="font-medium">
                        <a
                          href={localePath(`/recnik/${entry.slug}`, locale)}
                          className="hover:text-accent-text"
                        >
                          {entry.term}
                        </a>
                      </dt>
                      <dd className="text-sm text-ink-body">{entry.oneLiner}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
        </div>
      )}
    </Section>
  );
}
