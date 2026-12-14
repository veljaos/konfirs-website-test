import type { CollectionConfig, Field } from 'payload';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import {
  COMPLETION_LABELS,
  COMPLETION_RULES,
  DOCUMENT_KINDS,
  DOCUMENT_LABELS,
  FORMAT_LABELS,
  KIND_LABELS,
  LESSON_ORDERS,
  PRICING_KINDS,
  TRAINING_FORMATS,
  TRAINING_KINDS,
} from '@/lib/academy/model';
import { LESSON_BLOCKS } from '@/payload/blocks/lesson';
import { accessField, placeholderField, seoField, siteField, slugField } from '../../fields/common';
import { dayOnlyField } from '../../fields/day';
import { editorOrAdmin, publishedOrStaff } from '../../access';
import { lessonRead, staffFieldOnly } from '../../access/academy';
import { uniqueSlugPerSiteAndLocale } from '../../hooks/unique-slug';
import { notifyWaitlist } from '../../hooks/academy-waitlist';
import { lessonPublishGuard } from '../../hooks/lesson-publish-guard';

/** The one place a training's lessons are gated, so the rule reads once. */
const sampleField: Field = {
  name: 'sample',
  type: 'checkbox',
  defaultValue: false,
  admin: {
    position: 'sidebar',
    description:
      'A seeded example. Shown on the site with a "primer" badge so nobody mistakes it for a real training.',
  },
};

/**
 * A training: an obuka, a seminar or a kurs.
 *
 * Everything a learner is promised is a field here, because Veljko builds a
 * training the way he writes a post: in the admin, with no deploy. That is
 * the whole design constraint of this collection, and it is why the
 * completion rule, the document issued and the proctoring level are stored
 * rather than coded.
 */
export const Courses: CollectionConfig = {
  slug: 'courses',
  labels: { singular: 'Obuka', plural: 'Obuke' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'format', 'pricing', 'startsOn', '_status'],
    description: 'Trainings, seminars and courses. One row is one thing a learner can enrol in.',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: { beforeValidate: [uniqueSlugPerSiteAndLocale('courses')], afterChange: [notifyWaitlist] },
  fields: [
    siteField({ defaultValue: 'akademija' }),
    slugField(),
    placeholderField(),
    sampleField,
    {
      type: 'tabs',
      tabs: [
        {
          label: 'What it is',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true },
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'kurs',
              options: TRAINING_KINDS.map((value) => ({ label: KIND_LABELS[value], value })),
              admin: { description: 'The word a learner reads on the card.' },
            },
            {
              name: 'audience',
              type: 'select',
              required: true,
              defaultValue: 'owners',
              options: [
                { label: 'Owners and directors', value: 'owners' },
                { label: 'Accountants', value: 'accountants' },
                { label: 'Anyone', value: 'everyone' },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              localized: true,
              admin: { description: 'Two or three sentences. It is the card and the page lead.' },
            },
            {
              name: 'forWhom',
              type: 'textarea',
              localized: true,
              admin: { description: 'Who this is for, in their own words.' },
            },
            {
              name: 'outcomes',
              type: 'array',
              labels: {
                singular: 'What You will be able to do',
                plural: 'What You will be able to do',
              },
              fields: [{ name: 'text', type: 'text', required: true, localized: true }],
              admin: {
                description: 'One line each. Written as something the learner can do afterwards.',
              },
            },
            {
              name: 'body',
              type: 'richText',
              localized: true,
              admin: { description: 'The long description, if the summary is not enough.' },
            },
            { name: 'cover', type: 'upload', relationTo: 'media' },
            {
              name: 'trailerVideoId',
              type: 'text',
              admin: {
                description:
                  'Optional. A short video in the video library that opens on the training page.',
              },
            },
            {
              name: 'author',
              type: 'relationship',
              relationTo: 'authors',
              admin: { description: 'Who signs it. Veljko on every training today.' },
            },
            {
              name: 'topics',
              type: 'array',
              labels: { singular: 'Topic', plural: 'Topics' },
              fields: [{ name: 'text', type: 'text', required: true, localized: true }],
              admin: { description: 'Printed on the Sertifikat as what the training covered.' },
            },
          ],
        },
        {
          label: 'Format and price',
          fields: [
            {
              name: 'format',
              type: 'select',
              required: true,
              defaultValue: 'self-paced',
              options: TRAINING_FORMATS.map((value) => ({ label: FORMAT_LABELS[value], value })),
            },
            dayOnlyField({
              name: 'startsOn',
              admin: {
                condition: (data) => data?.format === 'cohort',
                description: 'The day the group starts. A day in Serbia, not a moment.',
              },
            }),
            dayOnlyField({
              name: 'endsOn',
              admin: { condition: (data) => data?.format === 'cohort' },
            }),
            {
              name: 'seatLimit',
              type: 'number',
              min: 1,
              admin: {
                condition: (data) => data?.format === 'cohort',
                description: 'Empty means no limit. Enrolment stops when the seats are taken.',
              },
            },
            {
              name: 'hours',
              type: 'number',
              min: 0,
              admin: {
                description: 'How many hours it is. Printed on the document and shown on the page.',
              },
            },
            {
              name: 'pricing',
              type: 'select',
              required: true,
              defaultValue: 'free',
              options: PRICING_KINDS.map((value) => ({
                label: value === 'free' ? 'Free' : 'Paid',
                value,
              })),
            },
            {
              name: 'priceNet',
              type: 'number',
              min: 0,
              admin: {
                condition: (data) => data?.pricing === 'paid',
                description:
                  'One net price in dinars, for one seat. PDV is added the way it is everywhere else on the site.',
              },
              validate: (value: unknown, { siblingData }: { siblingData?: unknown }) => {
                const data = siblingData as { pricing?: string } | undefined;
                if (data?.pricing !== 'paid') return true;
                return typeof value === 'number' && value > 0
                  ? true
                  : 'A paid training needs a price above zero, or it cannot be ordered.';
              },
            },
          ],
        },
        {
          label: 'Finishing',
          fields: [
            {
              name: 'lessonOrder',
              type: 'select',
              required: true,
              defaultValue: 'free',
              options: LESSON_ORDERS.map((value) => ({
                label: value === 'free' ? 'Any order' : 'One unlocked after the one before',
                value,
              })),
            },
            {
              name: 'completion',
              type: 'group',
              label: 'What counts as finished',
              fields: [
                {
                  name: 'rule',
                  type: 'select',
                  required: true,
                  defaultValue: 'lessons',
                  options: COMPLETION_RULES.map((value) => ({
                    label: COMPLETION_LABELS[value],
                    value,
                  })),
                },
                {
                  name: 'minScore',
                  type: 'number',
                  min: 0,
                  max: 100,
                  defaultValue: 70,
                  admin: {
                    condition: (_, sibling) =>
                      sibling?.rule === 'test' || sibling?.rule === 'combination',
                    description: 'Per cent on the final test.',
                  },
                },
                {
                  name: 'needsLessons',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: { condition: (_, sibling) => sibling?.rule === 'combination' },
                },
                {
                  name: 'needsTest',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: { condition: (_, sibling) => sibling?.rule === 'combination' },
                },
                {
                  name: 'needsAttendance',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { condition: (_, sibling) => sibling?.rule === 'combination' },
                },
              ],
            },
            {
              name: 'finalTest',
              type: 'relationship',
              relationTo: 'tests',
              admin: {
                description:
                  'The graded test at the end. The proctoring level is set on the test itself.',
              },
            },
            {
              name: 'badgeImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                condition: (data) =>
                  data?.documentKind === 'sertifikat' || data?.documentKind === 'both',
                description:
                  'The Open Badge’s picture: square, at least 600 × 600 px, PNG. Empty, the badge carries the square crop of the certificate’s rosette.',
              },
            },
            {
              name: 'documentKind',
              type: 'select',
              required: true,
              defaultValue: 'both',
              options: DOCUMENT_KINDS.map((value) => ({ label: DOCUMENT_LABELS[value], value })),
              admin: {
                description:
                  'What a learner gets when they finish. Both is the usual case: the Sertifikat is the one they show, the Potvrda is the formal one.',
              },
            },
            {
              name: 'requireSignature',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                condition: (data) =>
                  data?.documentKind === 'sertifikat' || data?.documentKind === 'both',
                description:
                  'On, the Sertifikat waits in the signing queue with the Potvrda. Off, it is issued as soon as it is earned. A Potvrda always waits: that is what it is.',
              },
            },
          ],
        },
        { label: 'Search engines', fields: [seoField()] },
      ],
    },
  ],
};

/**
 * A module: a heading in the programme with lessons under it.
 *
 * It is its own collection rather than an array on the training because the
 * lessons have to point at something, and because a module is reordered far
 * more often than it is created.
 */
export const CourseModules: CollectionConfig = {
  slug: 'courseModules',
  labels: { singular: 'Modul', plural: 'Moduli' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'order'],
  },
  defaultSort: 'order',
  access: { read: () => true, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 1,
      admin: { position: 'sidebar' },
    },
    { name: 'summary', type: 'textarea', localized: true },
  ],
};

/**
 * A lesson: mostly text, drawings and short animations, with video as one
 * block among the rest.
 *
 * The body is a block editor rather than free rich text so that an animation
 * can respect a reader who asked for less motion, a file can be gated, and a
 * check can answer back. `preview` is the lesson anybody may read without
 * enrolling, which every training should have one of.
 */
export const Lessons: CollectionConfig = {
  slug: 'lessons',
  labels: { singular: 'Lekcija', plural: 'Lekcije' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'module', 'order', '_status'],
    description: 'One lesson. Written from blocks, previewed as a learner sees it.',
    livePreview: {
      // The lesson's address needs its training's slug, which the editor
      // panel does not have, so the route resolves it from the id.
      url: ({ data }) => `/api/preview?collection=lessons&id=${String(data?.id ?? '')}`,
    },
  },
  defaultSort: 'order',
  versions: { drafts: true },
  access: {
    read: lessonRead,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: { beforeValidate: [uniqueSlugPerSiteAndLocale('lessons'), lessonPublishGuard] },
  fields: [
    siteField({ defaultValue: 'akademija' }),
    slugField(),
    placeholderField(),
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    {
      name: 'module',
      type: 'relationship',
      relationTo: 'courseModules',
      admin: { description: 'Which module it sits under. Empty puts it before the first module.' },
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 1,
      admin: { position: 'sidebar' },
    },
    { name: 'summary', type: 'textarea', localized: true },
    {
      name: 'durationMinutes',
      type: 'number',
      min: 0,
      admin: {
        position: 'sidebar',
        description: 'Roughly how long it takes. Shown next to the title.',
      },
    },
    {
      name: 'preview',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Open to everyone, enrolled or not. Give every training one.',
      },
    },
    accessField('email'),
    {
      name: 'body',
      type: 'blocks',
      localized: true,
      blocks: LESSON_BLOCKS,
      admin: {
        description:
          'The lesson itself. Text, pictures and animations first; video is one block among them.',
      },
    },
    {
      name: 'notes',
      type: 'richText',
      localized: true,
      editor: lexicalEditor({ features: ({ defaultFeatures }) => defaultFeatures }),
      access: { read: staffFieldOnly },
      admin: { description: 'Not shown to a learner. Notes to yourself about this lesson.' },
    },
  ],
};
