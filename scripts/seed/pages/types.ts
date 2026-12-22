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
   * What is open on the Serbian page itself: copy written to carry a page
   * until Veljko writes his own. Shown in the admin only, never to a
   * visitor, exactly like the English translation's note.
   */
  reviewNote?: string;
  /**
   * A page that must not go live half written: a page of business rules, or
   * a guide whose sections Veljko writes himself. The seed leaves it a
   * draft and ticks the box that refuses to publish it while a marker is
   * still in the sections.
   */
  hold?: boolean;
  /** The admin's note, where the seed's usual one does not say enough. */
  note?: string;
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
