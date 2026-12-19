import { LibraryCard } from '@/components/library/library-card';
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
  /** "Otvorite", on the card. */
  openLabel?: string;
  anchor?: string | null;
}

export function GlossaryList({
  variant = 'alphabet',
  eyebrow,
  heading,
  intro,
  entries,
  locale,
  openLabel = 'Otvorite',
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

      {/*
       * Two shapes, and the difference is the number of entries.
       *
       * A handful of terms on a marketing page are the library card, the
       * same one the calculators, the documents and the code lists use. The
       * whole Rečnik is not: two hundred cards is a wall, and a dictionary
       * is read by its first letter. So the A to Z index stays a list, and
       * that is a decision rather than an oversight.
       */}
      {variant === 'compact' ? (
        <ul className="grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <LibraryCard
              key={entry.id}
              lead={entry.term}
              title={entry.term}
              href={localePath(`/recnik/${entry.slug}`, locale)}
              open={openLabel}
              rows={entry.oneLiner ? [{ label: '', value: entry.oneLiner }] : []}
            />
          ))}
        </ul>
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
