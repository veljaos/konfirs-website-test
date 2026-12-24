import type { CollectionConfig, Field } from 'payload';

const has = (fields: Field[], name: string): boolean =>
  fields.some(
    (field) =>
      ('name' in field && field.name === name) ||
      (field.type === 'row' && has(field.fields, name)) ||
      (field.type === 'tabs' && field.tabs.some((tab) => has(tab.fields, name))),
  );

/**
 * The filter and "Pročitano" over every list whose documents can still carry
 * the note. Here and not in each collection, so a new one has them by itself.
 */
export function withUnreadTools(collection: CollectionConfig): CollectionConfig {
  if (collection.slug === 'testimonials' || !has(collection.fields, 'placeholderNote')) {
    return collection;
  }
  const components = collection.admin?.components;
  return {
    ...collection,
    admin: {
      ...collection.admin,
      components: {
        ...components,
        beforeListTable: [
          ...(components?.beforeListTable ?? []),
          '@/payload/components/unread-tools#UnreadTools',
        ],
      },
    },
  };
}
