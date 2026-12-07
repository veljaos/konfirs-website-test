import type { Block } from '../blocks';
import type { SeedRefs } from '../refs';

/** One seeded `pages` document. */
export interface PageSeed {
  site: string;
  slug: string;
  title: string;
  blocks: Block[];
  seo?: { title?: string; description?: string; noindex?: boolean };
  /** The English version of the same document, where there is one. */
  en?: { slug: string; title: string; blocks: Block[] };
}

export type PageBuilder = (refs: SeedRefs) => PageSeed[];
