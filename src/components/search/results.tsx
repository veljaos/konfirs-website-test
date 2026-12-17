import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';
import type { HybridHit } from '@/lib/search/hybrid';
import { mark, windowAround } from '@/lib/search/highlight';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { siteConfig, siteOrigin, type SiteKey } from '@/lib/site';

/**
 * The results, grouped by what they are.
 *
 * A person looking for a calculator and a person looking for an article are
 * served by the same box and want different answers out of it, so a flat
 * list of twenty mixed rows helps neither. The groups are ordered by the
 * best hit in each, so the kind the question was really about comes first.
 *
 * Under each title is the passage that matched, with the searched words
 * marked. That is the whole of what this search promises: Konfirs's own
 * words, with the part that answers the question shown. It never writes a
 * new answer, and the line at the bottom of the page says so.
 */

/** The order the kinds are shown in when their best hits tie. */
const ORDER = [
  'knowledgeBase',
  'posts',
  'calculators',
  'documents',
  'glossary',
  'courses',
  'code-lists',
  'caseStudies',
  'industries',
  'pages',
];

export interface ResultGroup {
  collection: string;
  hits: HybridHit[];
}

/** The hits, in groups, best group first. */
export function groupHits(hits: HybridHit[]): ResultGroup[] {
  const groups = new Map<string, HybridHit[]>();
  for (const hit of hits) {
    const found = groups.get(hit.collection);
    if (found) found.push(hit);
    else groups.set(hit.collection, [hit]);
  }

  return [...groups.entries()]
    .map(([collection, found]) => ({ collection, hits: found }))
    .sort((one, two) => {
      const best = (two.hits[0]?.score ?? 0) - (one.hits[0]?.score ?? 0);
      if (Math.abs(best) > 1e-9) return best;
      const left = ORDER.indexOf(one.collection);
      const right = ORDER.indexOf(two.collection);
      return (left < 0 ? 99 : left) - (right < 0 ? 99 : right);
    });
}

export function SearchResults({
  groups,
  term,
  locale,
  site,
  labels,
}: {
  groups: ResultGroup[];
  term: string;
  locale: Locale;
  /** The host the reader is on: a result anywhere else is linked in full. */
  site: SiteKey;
  labels: {
    kind: (collection: string) => string;
    locked: (hit: HybridHit) => string | null;
    bySense: string;
  };
}) {
  return (
    <div className="mt-8 flex flex-col gap-10">
      {groups.map((group) => (
        <section key={group.collection}>
          <h2 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
            {labels.kind(group.collection)}
          </h2>
          <ul className="mt-3 flex flex-col">
            {group.hits.map((hit) => (
              <li key={hit.id} className="border-border border-b py-5 last:border-0">
                <p className="flex flex-wrap items-center gap-2">
                  <Link
                    href={addressOf(hit, locale, site)}
                    className="font-heading text-ink text-lg font-semibold underline-offset-4 hover:underline"
                  >
                    {hit.title}
                  </Link>
                  {hit.site === site ? null : (
                    <Badge tone="neutral">{siteConfig(hit.site).name}</Badge>
                  )}
                  {labels.locked(hit) ? <Badge tone="neutral">{labels.locked(hit)}</Badge> : null}
                  {hit.found === 'semantic' ? <Badge tone="accent">{labels.bySense}</Badge> : null}
                </p>
                <Passage text={withoutTitle(hit.passage ?? hit.excerpt, hit.title)} term={term} />
                <p className="mt-2">
                  <Link
                    href={addressOf(hit, locale, site)}
                    className="text-accent-text inline-flex items-center gap-1 text-sm hover:underline"
                  >
                    {hit.path}
                    <ArrowRight aria-hidden strokeWidth={1.5} className="size-3.5" />
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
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
function Passage({ text, term }: { text: string; term: string }) {
  if (!text) return null;
  const runs = mark(windowAround(text, term), term);
  return (
    <p className="measure text-ink-body mt-1.5 text-sm">
      {runs.map((run, index) => (
        <span
          key={`${String(index)}-${run.text.slice(0, 8)}`}
          className={cn(run.hit && 'bg-accent-soft text-accent-text rounded-[3px] px-0.5')}
        >
          {run.text}
        </span>
      ))}
    </p>
  );
}
