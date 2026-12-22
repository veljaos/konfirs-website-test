import file from '../../../fixtures/search-metadata.json';
import type { SiteKey } from '@/lib/site';

/**
 * The first "Ključne reči" and "Pitanja na koja odgovara", per page.
 *
 * Written from each page's own content and keyed `site:path`, in Serbian.
 * The seed writes them into empty fields, where Veljko edits them from then
 * on. A page that is code has no fields to write into, so `./routes` reads
 * its words from here directly.
 */
export interface PageMetadata {
  keywords: string[];
  questions: string[];
}

export const PAGE_METADATA = file.pages as Record<string, PageMetadata>;

export function metadataFor(site: SiteKey | string, path: string): PageMetadata | null {
  return PAGE_METADATA[`${site}:${path}`] ?? null;
}
