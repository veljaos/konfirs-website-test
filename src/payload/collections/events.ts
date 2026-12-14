import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';

/** Petak pitanja, a webinar, a course intake: something that happens on a date. */
export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Događaj', plural: 'Događaji' },
  admin: { group: 'Sadržaj', useAsTitle: 'name', defaultColumns: ['name', 'kind', 'date', 'site'] },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: { beforeValidate: [uniqueSlugPerSiteAndLocale('events')] },
  fields: [
    siteField(),
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    placeholderField(),
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'petak-pitanja',
      options: [
        { label: 'Petak pitanja', value: 'petak-pitanja' },
        { label: 'Webinar', value: 'webinar' },
        { label: 'Prijava na obuku', value: 'course-intake' },
      ],
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'description', type: 'textarea', localized: true, required: true },
    {
      name: 'formKind',
      type: 'text',
      admin: { description: 'Koji obrazac strana prikazuje. Vrsta iz lib/forms/kinds.' },
    },
    {
      name: 'archive',
      type: 'richText',
      localized: true,
      admin: { description: 'Šta je pitano i šta je odgovoreno, zapisano posle događaja.' },
    },
    seoField(),
  ],
};
