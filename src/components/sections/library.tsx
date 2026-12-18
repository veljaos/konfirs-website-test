import Link from 'next/link';
import { ArrowRight, Calculator, FileText, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SearchBox } from '@/components/search/search-box';
import { TabsNav } from '@/components/ui/tabs-nav';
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
}: {
  of: 'calculators' | 'documents';
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: LibraryItem[];
  locale: Locale;
  /** The category chosen in the address, if any. */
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
  };
  anchor?: string | null;
}) {
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))] as string[];
  const shown = category ? items.filter((item) => item.category === category) : items;
  const popular = category ? [] : items.filter((item) => item.popular);

  const Icon = of === 'calculators' ? Calculator : FileText;
  const here = localePath(prefix, locale);

  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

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
        <TabsNav
          className="mt-8"
          label={labels.all}
          items={[
            { key: 'all', label: labels.all, href: here, current: !category },
            ...categories.map((name) => ({
              key: name,
              label: name,
              href: `${here}?kategorija=${encodeURIComponent(name)}`,
              current: name === category,
            })),
          ]}
        />
      ) : null}

      {shown.length === 0 ? (
        <p className="text-ink-body mt-8">{labels.empty}</p>
      ) : (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li
              key={item.id}
              className="border-border bg-surface flex flex-col rounded-[var(--radius-lg)] border p-5 transition-shadow duration-[var(--duration-touch)] hover:shadow-[var(--shadow-card)]"
            >
              <p className="flex flex-wrap items-center gap-2">
                <Icon className="text-accent-text size-5" aria-hidden strokeWidth={1.5} />
                {item.category ? <Badge>{item.category}</Badge> : null}
                {item.made ? <Badge tone="accent">{labels.made}</Badge> : null}
                {item.access === 'email' || item.access === 'subscription' ? (
                  <Badge tone="neutral">
                    <Lock className="me-1 size-3" aria-hidden />
                    {item.access === 'subscription'
                      ? labels.lockedSubscription
                      : labels.lockedAccount}
                  </Badge>
                ) : null}
              </p>

              <h3 className="font-heading text-ink mt-3 text-lg font-semibold">
                <Link
                  href={localePath(`${prefix}/${item.slug}`, locale)}
                  className="hover:text-accent-text"
                >
                  {item.title}
                </Link>
              </h3>

              {item.answers || item.description ? (
                <p className="text-ink-body mt-2 line-clamp-3 text-sm">
                  {item.answers ?? item.description}
                </p>
              ) : null}

              {item.inputs?.length ? (
                <p className="text-ink-muted mt-3 text-xs">
                  <span className="font-semibold tracking-wide uppercase">{labels.needs}</span>{' '}
                  {item.inputs.join(' · ')}
                </p>
              ) : null}

              <p className="mt-auto pt-4">
                <Link
                  href={localePath(`${prefix}/${item.slug}`, locale)}
                  className="text-accent-text inline-flex items-center gap-1 text-sm font-medium hover:underline"
                >
                  {labels.open}
                  {/* The title is already a link above; this one says what
                      it does, so a screen reader reading the links of the
                      page is not given the same name twice. */}
                  <span className="sr-only"> {item.title}</span>
                  <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
