import Link from 'next/link';
import { Calculator, FileText, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SearchBox } from '@/components/search/search-box';
import { FilterChips } from '@/components/library/filter-chips';
import { LibraryCard } from '@/components/library/library-card';
import { Section, SectionHeading } from './section';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

export interface LibraryItem {
  id: string | number;
  title: string;
  slug: string;
  /** One line: the question this answers, or when it is used. */
  answers?: string | null;
  description?: string | null;
  category?: string | null;
  /** What a reader has to have ready. Calculators only. */
  inputs?: string[];
  /**
   * The large line on the card: what this answers, in as few words as it
   * can be said. "Bruto → neto". Empty, the name stands in its place.
   */
  sample?: string | null;
  popular?: boolean;
  /**
   * What it takes to open it, straight from the admin setting: `public`,
   * `email` or `subscription`. The badge is worded from this, so the list,
   * the search results and the document's own page all say the same word.
   */
  access?: string | null;
  /** `made` is drawn by Liro Folio from a short form, not downloaded. */
  made?: boolean;
}

/**
 * The library: search, the frequently used ones, the categories, the cards.
 *
 * The categories are tabs that filter by a query parameter rather than
 * client state, so a category is an address: it can be linked to, opened in
 * a new tab, and found again in the history.
 */
export function Library({
  of,
  eyebrow,
  heading,
  intro,
  items,
  locale,
  category,
  prefix,
  popularHeading,
  labels,
  anchor,
  centred = false,
}: {
  of: 'calculators' | 'documents';
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: LibraryItem[];
  locale: Locale;
  /** The categories chosen in the address, if any. */
  category?: string | null;
  /** `/kalkulatori` or `/dokumenti`. */
  prefix: string;
  popularHeading?: string | null;
  labels: {
    searchLabel: string;
    searchPlaceholder: string;
    searchSubmit: string;
    all: string;
    needs: string;
    lockedAccount: string;
    lockedSubscription: string;
    made: string;
    empty: string;
    open: string;
    /** "Dobijate", the second line of a card. */
    gives: string;
  };
  anchor?: string | null;
  centred?: boolean;
}) {
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))] as string[];
  // More than one at a time: the chips toggle, and the address carries them
  // separated by commas. An unknown name is ignored rather than emptying
  // the list, because a link somebody kept is worth more than being strict.
  const chosen = (category ?? '')
    .split(',')
    .map((one) => one.trim())
    .filter((one) => categories.includes(one));
  const shown = chosen.length
    ? items.filter((item) => chosen.includes(item.category ?? ''))
    : items;
  const popular = chosen.length ? [] : items.filter((item) => item.popular);

  const Icon = of === 'calculators' ? Calculator : FileText;

  return (
    <Section anchor={anchor}>
      <div className={centred ? 'centred' : undefined}>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          intro={intro}
          align={centred ? 'center' : 'start'}
        />

        <SearchBox
          action={localePath('/pretraga', locale)}
          label={labels.searchLabel}
          placeholder={labels.searchPlaceholder}
          submit={labels.searchSubmit}
          className="mt-6"
        />

        {popularHeading && popular.length ? (
          <section className="mt-10">
            <h3 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
              {popularHeading}
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {popular.map((item) => (
                <li key={`popular-${String(item.id)}`}>
                  <Link
                    href={localePath(`${prefix}/${item.slug}`, locale)}
                    className="border-border bg-surface hover:border-accent inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors"
                  >
                    <Icon className="text-accent-text size-4" aria-hidden strokeWidth={1.5} />
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {categories.length > 1 ? (
          <div className="mt-8">
            <FilterChips categories={categories} chosen={chosen} allLabel={labels.all} />
          </div>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <p className="text-ink-body mt-8">{labels.empty}</p>
      ) : (
        <ul className="mt-8 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <LibraryCard
              key={item.id}
              lead={item.sample?.trim() || item.title}
              title={item.title}
              href={localePath(`${prefix}/${item.slug}`, locale)}
              category={item.category}
              open={labels.open}
              rows={[
                ...(item.inputs?.length
                  ? [{ label: labels.needs, value: item.inputs.join(' · ') }]
                  : []),
                ...(item.answers || item.description
                  ? [{ label: labels.gives, value: (item.answers ?? item.description) as string }]
                  : []),
              ]}
              badges={
                <>
                  {item.made ? <Badge tone="accent">{labels.made}</Badge> : null}
                  {item.access === 'email' || item.access === 'subscription' ? (
                    <Badge tone="neutral">
                      <Lock className="me-1 size-3" aria-hidden />
                      {item.access === 'subscription'
                        ? labels.lockedSubscription
                        : labels.lockedAccount}
                    </Badge>
                  ) : null}
                </>
              }
            />
          ))}
        </ul>
      )}
    </Section>
  );
}
