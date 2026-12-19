import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { categoryHue } from '@/components/sections/category-cover';

/**
 * One entry of a library: a calculator, a document, a term, a code list.
 *
 * Veljko's note in round 7b: the cards wanted an aesthetic of their own,
 * without pictures and without icons, that still lets somebody find their
 * way. So the card leads with type. The big line is what the entry answers,
 * said as shortly as it can be said: "Bruto → neto", "PDV prag",
 * "Odluka o popisu". Under it the name, then at most two lines saying what
 * it needs and what it gives, then the badges and the way in.
 *
 * The colour band at the top is the category's own, derived from its name
 * the same way the blog's drawn covers are, so one category is the same
 * colour wherever it appears and two neighbours are never the same.
 *
 * It is one component with variants rather than four cards that look alike
 * today: the libraries are the same list of things with different nouns in
 * them, and they drifted apart every round until they were written once.
 */
export interface LibraryCardRow {
  label: string;
  value: string;
}

export function LibraryCard({
  lead,
  title,
  href,
  category,
  rows,
  badges,
  open,
  className,
}: {
  /** The large typographic line: what this answers, in as few words. */
  lead: string;
  title: string;
  href: string;
  category?: string | null;
  /** At most two: what it needs, what it gives. */
  rows?: LibraryCardRow[];
  badges?: React.ReactNode;
  /** The words of the link at the bottom, e.g. "Otvorite". */
  open: string;
  className?: string;
}) {
  /*
   * The band's colour.
   *
   * With a category it is that category's own, derived from its name the
   * same way the blog's drawn covers are, so one category is the same
   * colour wherever it appears. Without one it is the host's accent rather
   * than a colour derived from nothing: a wall of cards in a blue nobody
   * chose, on a green site, is worse than a wall of cards in the green.
   */
  const named = Boolean(category?.trim());
  const hue = categoryHue(category);
  const band = named ? `hsl(${String(hue)} 55% 55%)` : 'var(--accent)';
  const leadColour = named ? `hsl(${String(hue)} 45% 32%)` : 'var(--accent-text)';

  return (
    <li className={cn('flex', className)}>
      <article className="border-border bg-surface depth-rest depth-hover hover:bg-surface-raised relative flex w-full flex-col overflow-hidden rounded-xl border transition-[box-shadow,background-color]">
        {/* The category, as a colour rather than as a word on a chip: the
            word is under the title where it is read, this is what makes a
            wall of cards readable at a glance. */}
        <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: band }} />

        <div className="flex flex-1 flex-col p-6 pt-7">
          <p
            className="font-heading text-ink text-2xl leading-tight font-semibold tracking-tight"
            style={{ color: leadColour }}
          >
            {lead}
          </p>

          <h3 className="text-ink mt-3 text-base font-semibold">
            <Link href={href} className="hover:text-accent-text no-underline">
              {/* The whole card is not one link here, because a library
                  card carries badges that are themselves information; the
                  title is the link and the arrow repeats it for the thumb. */}
              <span className="absolute inset-0" aria-hidden />
              {title}
            </Link>
          </h3>

          {rows?.length ? (
            <dl className="text-ink-body mt-4 flex flex-col gap-1.5 text-sm">
              {rows.slice(0, 2).map((row) => (
                <div key={row.label} className="flex gap-2">
                  <dt className="text-ink-muted shrink-0 text-xs font-semibold tracking-wide uppercase">
                    {row.label}
                  </dt>
                  <dd className="min-w-0">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
            <span className="flex flex-wrap items-center gap-2">
              {category ? (
                <span className="text-ink-muted text-xs tracking-wide uppercase">{category}</span>
              ) : null}
              {badges}
            </span>
            <span className="text-accent-text inline-flex items-center gap-1 text-sm font-medium">
              {open}
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </span>
          </div>
        </div>
      </article>
    </li>
  );
}
