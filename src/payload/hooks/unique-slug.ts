import type { CollectionBeforeValidateHook } from 'payload';
import { refused } from './refuse';

/**
 * A slug is unique within one site and one locale, which no single database
 * index expresses: the slug is localized, so the same row holds one slug per
 * language. This hook asks the collection itself.
 */
export function uniqueSlugPerSiteAndLocale(collection: string): CollectionBeforeValidateHook {
  return async ({ data, req, originalDoc, operation }) => {
    const slug = (data as Record<string, unknown> | undefined)?.slug;
    if (typeof slug !== 'string' || !slug) return data;

    const site =
      (data as Record<string, unknown>)?.site ??
      (originalDoc as Record<string, unknown> | undefined)?.site;

    const where: Record<string, unknown> = { slug: { equals: slug } };
    if (site) where.site = { equals: site };

    const existing = await req.payload.find({
      collection: collection as never,
      where: where as never,
      locale: req.locale as never,
      limit: 2,
      depth: 0,
      overrideAccess: true,
      pagination: false,
    });

    const clash = existing.docs.find(
      (doc) =>
        operation === 'create' || String((doc as { id: unknown }).id) !== String(originalDoc?.id),
    );

    if (clash) {
      throw refused(
        `Adresa „${slug}” već postoji na ovom sajtu i na ovom jeziku. Izaberite drugu.`,
      );
    }

    return data;
  };
}
