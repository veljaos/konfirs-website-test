import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload';
import { SITE_KEYS, SITES } from '@/lib/site';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField, validityFields } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate';
import { noPlaceholderWhenPublished } from '../hooks/publish-guards';
import { searchFields } from '../fields/search';

/** The day a post goes out is its date, unless somebody wrote another. */
const datePublished: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (data?._status !== 'published') return data;
  const dated = 'publishedAt' in data ? data.publishedAt : originalDoc?.publishedAt;
  return dated ? data : { ...data, publishedAt: new Date().toISOString() };
};

/**
 * An article. Rule 5 of the acceptance list applies here above all: author,
 * licence, date and validity are fields, not something a writer remembers to
 * type into the body.
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Tekst', plural: 'Tekstovi' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'title',
    defaultColumns: ['title', 'site', 'category', 'publishedAt', '_status', 'placeholderNote'],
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
    beforeValidate: [
      datePublished,
      uniqueSlugPerSiteAndLocale('posts'),
      noPlaceholderWhenPublished,
    ],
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
        description: 'Tri rečenice. Suština teksta, za onoga ko žuri.',
      },
    },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', localized: true, required: true },
    {
      type: 'collapsible',
      label: 'Ko stoji iza teksta',
      fields: [
        { name: 'author', type: 'relationship', relationTo: 'authors', required: true },
        {
          name: 'reviewer',
          type: 'relationship',
          relationTo: 'authors',
          admin: { description: 'Prikazuje se kao „Pregledao”. Nije obavezno.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Kada važi',
      fields: [
        validityFields(),
        {
          name: 'validityNote',
          type: 'text',
          localized: true,
          admin: {
            description: 'Stoji na traci. „Važi za 2027.” Prazno, izvodi se iz datuma.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Gde stoji',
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
          admin: {
            components: { RowLabel: '@/payload/components/row-label#TextRow' },
          },
          fields: [{ name: 'tag', type: 'text', localized: true, required: true }],
        },
        { name: 'relatedPosts', type: 'relationship', relationTo: 'posts', hasMany: true },
        {
          name: 'crossSiteLinks',
          type: 'array',
          admin: {
            components: { RowLabel: '@/payload/components/row-label#LinkRow' },
          },
          labels: { singular: 'Link na drugi sajt', plural: 'Linkovi na druge sajtove' },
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
      name: 'advice',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '@/payload/components/post-advice#PostAdvice' },
      },
    },
    {
      // Which capacity the author signed in. An expert text carries the
      // licence number, which is the part a reader can check; an answer to a
      // business question is not an accountant's opinion and does not.
      name: 'signedAs',
      type: 'select',
      defaultValue: 'expert',
      options: [
        { label: 'Stručan tekst, sa licencom', value: 'expert' },
        { label: 'Odgovor, potpisan kao konsultant', value: 'answer' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Odgovor se potpisuje autorovim zvanjem za odgovore i bez brojeva licenci. Petak pitanja, Jedno pitanje i Intelligence arhiva su odgovori.',
      },
    },
    {
      name: 'cta',
      type: 'select',
      defaultValue: 'intake',
      options: [
        { label: 'Upitnik', value: 'intake' },
        { label: 'Besplatan pregled knjiga', value: 'books-review' },
        { label: 'Jedno pitanje', value: 'one-question' },
        { label: 'Za preduzetnike', value: 'preduzetnik' },
        { label: 'Liro Business Apps', value: 'liro' },
        { label: 'Probni izveštaj', value: 'trial-report' },
        { label: 'Vesti', value: 'newsletter' },
        { label: 'Ništa', value: 'none' },
      ],
      admin: { position: 'sidebar', description: 'Koja radnja zatvara tekst.' },
    },
    {
      name: 'faq',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#QuestionRow' },
      },
      labels: { singular: 'Pitanje', plural: 'Pitanja' },
      fields: [
        { name: 'question', type: 'text', localized: true, required: true },
        { name: 'answer', type: 'textarea', localized: true, required: true },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description:
          'Prazno, upisuje se kada tekst objavite. Datum u budućnosti drži objavljen tekst van spiskova, mape sajta i prijemnika vesti do tog dana.',
      },
    },
    seoField(),
    searchFields(),
  ],
};
