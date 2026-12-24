import type { CollectionConfig, Field } from 'payload';
import { COLLECTION_PATHS } from '@/lib/i18n/addresses';
import { CHANGED_FIELD } from '@/lib/seo/changed';
import { seoField } from './fields/common';
import { tellIndexNow, tellIndexNowGone } from './hooks/index-now';
import { redirectOldAddress, rememberAddress } from './hooks/moved';
import { rememberTextChange } from './hooks/text-changed';

/**
 * What every row that is a page of the site carries, put on in one place.
 *
 * Its words for a search engine and how they will look there, the day its
 * text last changed, a redirect when its address moves, and "Objavite
 * kasnije" where it keeps drafts. A new kind of page gets all of it by being
 * listed in `COLLECTION_PATHS`.
 */
const PUBLIC = new Set(['pages', 'categories', ...COLLECTION_PATHS.map((one) => one.collection)]);

const changed: Field = {
  name: CHANGED_FIELD,
  type: 'date',
  label: 'Tekst izmenjen',
  admin: {
    position: 'sidebar',
    readOnly: true,
    date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy. HH:mm' },
    description:
      'Menja se samo kada se promeni nešto što posetilac čita. Isti datum dobijaju Google i mapa sajta.',
    condition: (data) => Boolean((data as Record<string, unknown> | undefined)?.[CHANGED_FIELD]),
  },
};

/** Also inside a row, a collapsible or a tab, which are not levels of their own. */
const has = (fields: Field[], name: string): boolean =>
  fields.some((one) => {
    if ('name' in one && one.name) return one.name === name;
    if (one.type === 'tabs') return one.tabs.some((tab) => has(tab.fields, name));
    return 'fields' in one && has(one.fields, name);
  });

function later(versions: CollectionConfig['versions']): CollectionConfig['versions'] {
  if (typeof versions !== 'object' || !versions.drafts) return versions;
  const drafts = typeof versions.drafts === 'object' ? versions.drafts : {};
  return { ...versions, drafts: { ...drafts, schedulePublish: true } };
}

export function withPublicPage(collection: CollectionConfig): CollectionConfig {
  if (!PUBLIC.has(collection.slug)) return collection;
  return {
    ...collection,
    versions: later(collection.versions),
    fields: [...collection.fields, ...(has(collection.fields, 'seo') ? [] : [seoField()]), changed],
    hooks: {
      ...collection.hooks,
      beforeChange: [
        ...(collection.hooks?.beforeChange ?? []),
        rememberTextChange,
        rememberAddress,
      ],
      afterChange: [
        ...(collection.hooks?.afterChange ?? []),
        redirectOldAddress,
        // After it, so an address that moved is known under both names.
        tellIndexNow,
      ],
      afterDelete: [...(collection.hooks?.afterDelete ?? []), tellIndexNowGone],
    },
  };
}
