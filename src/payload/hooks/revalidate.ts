import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';
import { revalidateTag } from 'next/cache';

/**
 * Pages are rendered once and kept until the thing behind them changes. Each
 * collection has one cache tag; a change clears that tag, which is all the
 * revalidation the brief asks for and nothing a reader has to wait for.
 */
export function cacheTag(collection: string, site?: string | null): string {
  return site ? `${collection}:${site}` : collection;
}

export function revalidateAfterChange(collection: string): CollectionAfterChangeHook {
  return ({ doc, req }) => {
    if (req.context?.skipRevalidate) return doc;
    const site = (doc as { site?: string | null }).site ?? null;
    try {
      // `expire: 0` purges at once: an editor who saves expects to see the
      // page change, not to wait for a window to pass.
      revalidateTag(cacheTag(collection), { expire: 0 });
      if (site) revalidateTag(cacheTag(collection, site), { expire: 0 });
    } catch {
      // Outside a request that can revalidate (a seed, a job), there is
      // nothing to clear and nothing to report.
    }
    return doc;
  };
}

export function revalidateAfterDelete(collection: string): CollectionAfterDeleteHook {
  return ({ doc, req }) => {
    if (req.context?.skipRevalidate) return doc;
    const site = (doc as { site?: string | null })?.site ?? null;
    try {
      revalidateTag(cacheTag(collection), { expire: 0 });
      if (site) revalidateTag(cacheTag(collection, site), { expire: 0 });
    } catch {
      /* nothing to clear */
    }
    return doc;
  };
}
