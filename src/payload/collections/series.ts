import type { CollectionConfig } from 'payload';
import { anyone, editorForTheirSites } from '../access';
import { siteField, slugField } from '../fields/common';

export const Series: CollectionConfig = {
  slug: 'series',
  labels: { singular: 'Serijal', plural: 'Serijali' },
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
