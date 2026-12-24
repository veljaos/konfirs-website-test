import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';
import type { HybridHit } from '@/lib/search/hybrid';
import { mark, windowAround } from '@/lib/search/highlight';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { siteConfig, siteOrigin, type SiteKey } from '@/lib/site';
import { ClickedResult } from './clicked';

/**
 * The results: one list, tight, with the whole row a link.
 *
 * It used to be grouped by kind, with a heading above each group and the
 * raw path printed under every title. Both are gone. The kind is a filter
 * now, with a count, at the top of the page, which is the same information
 * in one place instead of scattered down the page; and the path under a
 * title is a slug, which tells a reader nothing and takes a line.
 *
 * What is left is what a result is for: the title, where it lives when that
 * is not here, whether it is locked, and the passage that matched with the
 * searched words marked. Four or five of them fit in the first screen.
 *
 * Konfirs never writes an answer. The line at the bottom of the page says
 * so, because a search that looks like it might have is a promise Konfirs
 * has not made.
 */

export function SearchResults({
  hits,
  term,
  locale,
  site,
  searchId,
  labels,
}: {
  hits: HybridHit[];
  term: string;
  locale: Locale;
  /** The host the reader is on: a result anywhere else is linked in full. */
  site: SiteKey;
  /** The row this search wrote down, so a click can be written onto it. */
  searchId?: string | null;
  labels: {
    kind: (kind: string) => string;
    locked: (hit: HybridHit) => string | null;
    bySense: string;
  };
}) {
  return (
    <ul className="border-border mt-6 flex flex-col border-t">
      {hits.map((hit, index) => {
        const href = addressOf(hit, locale, site);
        const locked = labels.locked(hit);
        return (
          <li
            key={hit.id}
            id={`rezultat-${String(index + 1)}`}
            className="border-border scroll-mt-24 border-b"
          >
            <ClickedResult
              searchId={searchId ?? null}
              path={hit.path}
              position={index + 1}
              kind={hit.kind}
            >
              <Link
                href={href}
                className="group hover:bg-surface-raised -mx-3 block rounded-[var(--radius-sm)] px-3 py-4 transition-colors"
              >
                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-heading text-ink text-lg font-semibold underline-offset-4 group-hover:underline">
                    {hit.title}
                  </span>
                  {hit.heading ? (
                    <span className="text-ink-muted text-sm">· {hit.heading}</span>
                  ) : null}
                  <span className="text-ink-muted text-xs tracking-wide uppercase">
                    {labels.kind(hit.kind)}
                  </span>
                  {hit.site === site ? null : (
                    <Badge tone="neutral">{siteConfig(hit.site).name}</Badge>
                  )}
                  {locked ? (
                    <Badge tone="warning" className="gap-1">
                      <Lock aria-hidden strokeWidth={2} className="size-3" />
                      {locked}
                    </Badge>
                  ) : null}
                  {hit.found === 'semantic' ? <Badge tone="accent">{labels.bySense}</Badge> : null}
                </span>
                <Passage
                  text={withoutTitle(hit.passage ?? hit.excerpt, hit.title)}
                  term={term}
                  // A Rečnik entry is its definition: the first two lines
                  // of it answer the search outright, where a window
                  // around the matched word starts mid-sentence and
                  // answers nothing.
                  fromStart={hit.kind === 'pojam'}
                />
              </Link>
            </ClickedResult>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The passage without the title it was stored with.
 *
 * Every chunk carries its document's title at the top, so that a passage
 * from the middle of an article still knows what article it is in. Under
 * the title on the screen that is the title twice, so it comes off here.
 */
function withoutTitle(passage: string, title: string): string {
  const head = title.trim();
  if (!head || !passage.startsWith(head)) return passage;
  return passage.slice(head.length).replace(/^[\s\n]+/, '');
}

/**
 * Where a result is read.
 *
 * A path on this host, and the whole address on any other: Konfirs's
 * knowledge is spread over five hosts and a reader should not have to know
 * which, so the search crosses them and the link carries the host with it.
 */
function addressOf(hit: HybridHit, locale: Locale, here: SiteKey): string {
  const path = localePath(hit.path, locale);
  return hit.site === here ? path : `${siteOrigin(hit.site)}${path}`;
}

/** The matching part of a passage, with the words marked. */
function Passage({
  text,
  term,
  fromStart = false,
}: {
  text: string;
  term: string;
  /** Read from the beginning, for a definition, rather than at the match. */
  fromStart?: boolean;
}) {
  if (!text) return null;
  const runs = mark(fromStart ? text.slice(0, 260) : windowAround(text, term), term);
  return (
    <span className={cn('measure text-ink-body mt-1 block text-sm', fromStart && 'line-clamp-2')}>
      {runs.map((run, index) => (
        <span
          key={`${String(index)}-${run.text.slice(0, 8)}`}
          className={cn(run.hit && 'bg-accent-soft text-accent-text rounded-[3px] px-0.5')}
        >
          {run.text}
        </span>
      ))}
    </span>
  );
}
