import type { CollectionConfig, GlobalConfig } from 'payload';
import { editorOrAdmin } from './access';

/**
 * What was here before, and who may see it.
 *
 * Two rules, applied to every collection and global in one place so that a
 * new one cannot forget them.
 *
 * The first is that text and prices a visitor reads keep their history: a
 * change made by hand or by `pnpm content:import` can be opened under
 * "Verzije" and put back. The collections that also have drafts keep it
 * already; these are the rest.
 *
 * The second is about reading. Where a collection does not say who may read
 * its versions, Payload lets in anybody who is signed in, and on this site
 * that is every learner: the versions of a test hold its right answers, and
 * the versions of a page hold what was never published. They are for staff.
 */
export const KEEPS_HISTORY = new Set([
  'categories',
  'series',
  'servicePriceGroups',
  'servicePrices',
  'testimonials',
  'documents',
  'calculators',
  'courseModules',
  'liveSessions',
  'authors',
  'instructors',
  'products',
  'plans',
  'modules',
  'bundles',
  'limits',
  'addOns',
  'holidays',
]);

export function withHistory(collection: CollectionConfig): CollectionConfig {
  const versions =
    collection.versions ??
    (KEEPS_HISTORY.has(collection.slug) ? { drafts: false, maxPerDoc: 25 } : undefined);
  if (!versions) return collection;
  return {
    ...collection,
    versions,
    access: {
      ...collection.access,
      readVersions: collection.access?.readVersions ?? editorOrAdmin,
    },
  };
}

export function withGlobalHistory(global: GlobalConfig): GlobalConfig {
  return {
    ...global,
    versions: global.versions ?? { drafts: false, max: 25 },
    access: { ...global.access, readVersions: global.access?.readVersions ?? editorOrAdmin },
  };
}
