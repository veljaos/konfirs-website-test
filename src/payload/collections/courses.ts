import type { CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { accessField, placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';

/**
 * Courses and lessons exist so the academy's content can be written now. The
 * learning system itself is not in v1: there is no video hosting and no
 * progress tracking, and the first lesson is simply a page.
 */
export const Courses: CollectionConfig = {
  slug: 'courses',
  admin: {
    group: 'Academy',
    useAsTitle: 'title',
    defaultColumns: ['title', 'audience', '_status'],
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('courses')],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField({ defaultValue: 'akademija' }),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    {
      name: 'audience',
      type: 'select',
      required: true,
      defaultValue: 'owners',
      options: [
        { label: 'Owners', value: 'owners' },
        { label: 'Accountants', value: 'accountants' },
      ],
    },
    { name: 'summary', type: 'textarea', localized: true, required: true },
    { name: 'body', type: 'richText', localized: true },
    {
      name: 'syllabus',
      type: 'array',
      labels: { singular: 'Unit', plural: 'Syllabus' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        { name: 'duration', type: 'text', localized: true },
      ],
    },
    { name: 'price', type: 'text', localized: true },
    {
      name: 'certificate',
      type: 'checkbox',
      defaultValue: false,
      label: 'Ends with a certificate',
    },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    seoField(),
  ],
};

export const Lessons: CollectionConfig = {
  slug: 'lessons',
  admin: {
    group: 'Academy',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'order', 'access'],
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: { beforeValidate: [uniqueSlugPerSiteAndLocale('lessons')] },
  fields: [
    siteField({ defaultValue: 'akademija' }),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true },
    { name: 'order', type: 'number', required: true, defaultValue: 1, min: 1 },
    { name: 'summary', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true },
    accessField('public'),
  ],
};
