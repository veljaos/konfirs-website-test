import type { CollectionConfig } from 'payload';
import { SITE_KEYS, SITES } from '@/lib/site';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField, validityFields } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate';

/**
 * An article. Rule 5 of the acceptance list applies here above all: author,
 * licence, date and validity are fields, not something a writer remembers to
 * type into the body.
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'site', 'category', 'publishedAt', '_status'],
    livePreview: {
      url: ({ data }) =>
        `/api/preview?collection=posts&slug=${encodeURIComponent(String(data?.slug ?? ''))}&site=${String(data?.site ?? 'www')}`,
    },
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
    readVersions: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('posts')],
    afterChange: [revalidateAfterChange('posts'), indexOnChange],
    afterDelete: [revalidateAfterDelete('posts'), dropFromIndex],
  },
  fields: [
    siteField(),
    { name: 'title', type: 'text', localized: true, required: true },
    slugField(),
    placeholderField(),
    {
      name: 'tldr',
      type: 'textarea',
      localized: true,
      admin: {
        description: 'Three sentences. The whole point of the article, for someone in a hurry.',
      },
    },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', localized: true, required: true },
    {
      type: 'collapsible',
      label: 'Who stands behind it',
      fields: [
        { name: 'author', type: 'relationship', relationTo: 'authors', required: true },
        {
          name: 'reviewer',
          type: 'relationship',
          relationTo: 'authors',
          admin: { description: 'Shown as "Pregledao". Optional.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'When it applies',
      fields: [
        validityFields(),
        {
          name: 'validityNote',
          type: 'text',
          localized: true,
          admin: {
            description:
              'Shown in the banner. "Važi za 2027." Leave empty to derive it from the dates.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Where it sits',
      fields: [
        { name: 'category', type: 'relationship', relationTo: 'categories' },
        {
          type: 'row',
          fields: [
            { name: 'series', type: 'relationship', relationTo: 'series', admin: { width: '70%' } },
            { name: 'seriesOrder', type: 'number', min: 1, admin: { width: '30%' } },
          ],
        },
        {
          name: 'tags',
          type: 'array',
          fields: [{ name: 'tag', type: 'text', localized: true, required: true }],
        },
        { name: 'relatedPosts', type: 'relationship', relationTo: 'posts', hasMany: true },
        {
          name: 'crossSiteLinks',
          type: 'array',
          labels: { singular: 'Link to another host', plural: 'Links to other hosts' },
          fields: [
            {
              name: 'site',
              type: 'select',
              required: true,
              options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
            },
            { name: 'url', type: 'text', required: true },
            { name: 'label', type: 'text', localized: true, required: true },
          ],
        },
      ],
    },
    {
      // Which capacity the author signed in. An expert text carries the
      // licence number, which is the part a reader can check; an answer to a
      // business question is not an accountant's opinion and does not.
      name: 'signedAs',
      type: 'select',
      defaultValue: 'expert',
      options: [
        { label: 'Expert text, with the licence', value: 'expert' },
        { label: 'Answer, signed as a consultant', value: 'answer' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'An answer is signed with the author\u2019s answer title and without the licence numbers. Petak pitanja, Jedno pitanje and the Intelligence archive are answers.',
      },
    },
    {
      name: 'cta',
      type: 'select',
      defaultValue: 'intake',
      options: [
        { label: 'Questionnaire', value: 'intake' },
        { label: 'Free books review', value: 'books-review' },
        { label: 'One question', value: 'one-question' },
        { label: 'Za preduzetnike', value: 'preduzetnik' },
        { label: 'Liro Business Apps', value: 'liro' },
        { label: 'Trial report', value: 'trial-report' },
        { label: 'Newsletter', value: 'newsletter' },
        { label: 'None', value: 'none' },
      ],
      admin: { position: 'sidebar', description: 'Which action closes the article.' },
    },
    {
      name: 'faq',
      type: 'array',
      labels: { singular: 'Question', plural: 'Questions' },
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'A date in the future keeps the article out of lists until then.',
      },
    },
    seoField(),
  ],
};
