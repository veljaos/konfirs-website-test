import type { CollectionConfig } from 'payload';
import { anyone, editorForTheirSites } from '../access';
import { siteField, slugField } from '../fields/common';

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Kategorija', plural: 'Kategorije' },
  admin: { group: 'Sadržaj', useAsTitle: 'name', defaultColumns: ['name', 'site'] },
  access: {
    read: anyone,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  fields: [
    siteField(),
    { name: 'name', type: 'text', localized: true, required: true },
    slugField('name'),
    { name: 'description', type: 'textarea', localized: true },
  ],
};
