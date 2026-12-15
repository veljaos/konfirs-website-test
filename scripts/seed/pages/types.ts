import type { Block } from '../blocks';
import type { SeedRefs } from '../refs';

/** One seeded `pages` document. */
export interface PageSeed {
  site: string;
  slug: string;
  title: string;
  blocks: Block[];
  seo?: { title?: string; description?: string; noindex?: boolean };
  /**
   * The English version of the same document, where there is one. It is a
   * translation nobody has read yet, which `reviewNote` says in the admin.
   */
  en?: {
    slug: string;
    title: string;
    blocks: Block[];
    seo?: { title?: string; description?: string };
  };
}

export type PageBuilder = (refs: SeedRefs) => PageSeed[];
