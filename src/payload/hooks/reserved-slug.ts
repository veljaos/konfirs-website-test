import type { CollectionBeforeValidateHook } from 'payload';
import { isCodeRendered } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';
import { refused } from './refuse';

/**
 * Refuses a slug at an address the application already answers at.
 *
 * Next matches a folder in the route tree before the catch-all that renders
 * pages, so a document saved at `/upitnik` would simply never be seen: the
 * questionnaire would answer instead. Silently losing an editor's afternoon
 * is worse than refusing the save, and the message says which address is
 * taken.
 *
 * It refuses only what code really renders. `/dokumenti` is an editor's page
 * over a code-rendered detail route and stays allowed; `/dokumenti/<slug>` is
 * not. The table is `RENDERED` in src/lib/routes.ts.
 */
export const reservedSlug: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const slug = (data as Record<string, unknown> | undefined)?.slug;
  if (typeof slug !== 'string' || !slug) return data;

  const asked =
    (data as Record<string, unknown> | undefined)?.site ??
    (originalDoc as Record<string, unknown> | undefined)?.site;
  const site = typeof asked === 'string' ? asked : undefined;
  if (!isSiteKey(site)) return data;

  if (isCodeRendered(site, slug)) {
    throw refused(
      `"${slug}" is an address this site builds itself, so a page saved there would never be seen. Choose another slug.`,
    );
  }

  return data;
};
