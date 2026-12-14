import type { CollectionConfig } from 'payload';
import { editorForTheirSites } from '../access';
import { placeholderField, siteField } from '../fields/common';

/**
 * A testimonial names the company, the person and the trade. It is not
 * published without consent on record: `consentGiven` must be true, and the
 * hook refuses otherwise rather than quietly hiding it.
 */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Preporuka', plural: 'Preporuke' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'company',
    defaultColumns: ['company', 'person', 'site', 'consentGiven'],
  },
  access: {
    read: ({ req }) => {
      const roles = (req.user as { roles?: string[] } | null)?.roles ?? [];
      if (roles.includes('admin') || roles.includes('editor')) return true;
      return { consentGiven: { equals: true } };
    },
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  fields: [
    siteField(),
    { name: 'company', type: 'text', required: true },
    { name: 'person', type: 'text', required: true },
    { name: 'role', type: 'text', localized: true },
    { name: 'industry', type: 'text', localized: true },
    { name: 'quote', type: 'textarea', localized: true, required: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'consentGiven',
      type: 'checkbox',
      defaultValue: false,
      required: true,
      admin: {
        position: 'sidebar',
        description:
          'Na sajtu se ne prikazuje ništa dok ovo nije štiklirano, uz pristanak u dosijeu.',
      },
    },
    { name: 'consentAt', type: 'date', admin: { position: 'sidebar' } },
    placeholderField(),
  ],
};
