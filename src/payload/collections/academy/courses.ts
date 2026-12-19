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
import { noPlaceholderWhenPublished, trainingNeedsALesson } from '../../hooks/publish-guards';
import { searchFields } from '../../fields/search';

/** The one place a training's lessons are gated, so the rule reads once. */
const sampleField: Field = {
  name: 'sample',
  type: 'checkbox',
  defaultValue: false,
  admin: {
    position: 'sidebar',
    description:
      'Primer iz početnog punjenja. Na sajtu nosi oznaku „primer” da ga niko ne pomeša sa pravom obukom.',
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
    description:
      'Obuke, seminari i kursevi. Jedan red je jedna stvar na koju polaznik može da se prijavi.',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: {
    beforeValidate: [
      uniqueSlugPerSiteAndLocale('courses'),
      noPlaceholderWhenPublished,
      trainingNeedsALesson,
    ],
    afterChange: [notifyWaitlist],
  },
  fields: [
    siteField({ defaultValue: 'akademija' }),
    slugField(),
    placeholderField(),
    sampleField,
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Šta je to',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true },
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'kurs',
              options: TRAINING_KINDS.map((value) => ({ label: KIND_LABELS[value], value })),
              admin: { description: 'Reč koju polaznik čita na kartici.' },
            },
            {
              name: 'audience',
              type: 'select',
              required: true,
              defaultValue: 'owners',
              options: [
                { label: 'Vlasnici i direktori', value: 'owners' },
                { label: 'Računovođe', value: 'accountants' },
                { label: 'Svi', value: 'everyone' },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              localized: true,
              admin: { description: 'Dve ili tri rečenice. To je tekst na kartici i uvod strane.' },
            },
            {
              name: 'forWhom',
              type: 'textarea',
              localized: true,
              admin: { description: 'Za koga je, njihovim rečima.' },
            },
            {
              name: 'outcomes',
              type: 'array',
              labels: {
                singular: 'Šta ćete umeti',
                plural: 'Šta ćete umeti',
              },
              fields: [{ name: 'text', type: 'text', required: true, localized: true }],
              admin: {
                components: { RowLabel: '@/payload/components/row-label#TextRow' },
                description: 'Po jedan red. Napisano kao nešto što polaznik posle ume da uradi.',
              },
            },
            {
              name: 'body',
              type: 'richText',
              localized: true,
              admin: { description: 'Duži opis, ako sažetak nije dovoljan.' },
            },
            { name: 'cover', type: 'upload', relationTo: 'media' },
            {
              name: 'trailerVideoId',
              type: 'text',
              admin: {
                description:
                  'Nije obavezno. Kratak snimak iz video biblioteke koji se otvara na strani obuke.',
              },
            },
            {
              name: 'author',
              type: 'relationship',
              relationTo: 'authors',
              admin: { description: 'Ko potpisuje. Danas Veljko na svakoj obuci.' },
            },
            {
              name: 'instructor',
              label: 'Predavač',
              type: 'relationship',
              relationTo: 'instructors',
              admin: {
                description:
                  'Ko drži obuku. Stoji ispod naslova na strani obuke i na kartici u katalogu.',
              },
            },
            {
              name: 'topics',
              type: 'array',
              labels: { singular: 'Tema', plural: 'Teme' },
              fields: [{ name: 'text', type: 'text', required: true, localized: true }],
              admin: {
                components: { RowLabel: '@/payload/components/row-label#TextRow' },
                description: 'Štampa se na sertifikatu kao ono što je obuka obuhvatila.',
              },
            },
          ],
        },
        {
          label: 'Oblik i cena',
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
                description: 'Dan kada grupa počinje. Dan po srpskom vremenu, a ne trenutak.',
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
                description: 'Prazno znači bez ograničenja. Prijave staju kada se mesta popune.',
              },
            },
            {
              name: 'hours',
              type: 'number',
              min: 0,
              admin: {
                description: 'Koliko traje u časovima. Štampa se na dokumentu i stoji na strani.',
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
                  'Jedna neto cena u dinarima, za jedno mesto. PDV se dodaje kao i svuda na sajtu.',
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
          label: 'Završetak',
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
              label: 'Šta se računa kao završeno',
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
                    description: 'Procenat na završnom testu.',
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
                description: 'Završni test koji se ocenjuje. Nivo nadzora se bira na samom testu.',
              },
            },
            {
              name: 'badgeImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                condition: (data) => data?.documentKind === 'sertifikat',
                description:
                  'Slika za Open Badge: kvadratna, najmanje 600 × 600 piksela, PNG. Prazno, bedž nosi kvadratni isečak rozete sa sertifikata.',
              },
            },
            {
              name: 'comingSoon',
              type: 'checkbox',
              defaultValue: false,
              label: 'Uskoro, sa listom čekanja',
              admin: {
                position: 'sidebar',
                description:
                  'Uključeno, obuka sme da se objavi i bez ijedne lekcije: strana onda nosi „Javite mi kada počne” umesto prijave. Isključite je kada objavite prvu lekciju.',
              },
            },
            {
              name: 'documentKind',
              type: 'select',
              required: true,
              defaultValue: 'sertifikat',
              options: DOCUMENT_KINDS.map((value) => ({ label: DOCUMENT_LABELS[value], value })),
              admin: {
                description:
                  'Šta polaznik dobija kada završi. Sertifikat čeka u redu za potpis i izdaje se kada ga potpišete. Potvrda se ne izdaje automatski: polaznik je traži sa strane „Moje obuke” kada mu zatreba.',
              },
            },
          ],
        },
        { label: 'Pretraživači', fields: [seoField()] },
        { label: 'Pretraga i veze', fields: [searchFields()] },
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
  orderable: true,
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
      defaultValue: 1,
      admin: {
        position: 'sidebar',
        description:
          'Redosled se menja prevlačenjem na spisku. Ovaj broj ostaje zbog redova upisanih ranije i koristi se samo kada dva reda stoje na istom mestu.',
      },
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
  // Drag a lesson where it belongs, instead of typing numbers into twenty
  // rows to put one in the middle. Payload keeps the order in `_order` with
  // fractional indexing, so moving one row rewrites one row.
  orderable: true,
  labels: { singular: 'Lekcija', plural: 'Lekcije' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'module', 'order', '_status'],
    description: 'Jedna lekcija. Piše se blokovima, a pregleda onako kako je vidi polaznik.',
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
      admin: { description: 'Pod koju celinu spada. Prazno je stavlja ispred prve celine.' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 1,
      admin: {
        position: 'sidebar',
        description:
          'Redosled se menja prevlačenjem na spisku. Ovaj broj ostaje zbog redova upisanih ranije i koristi se samo kada dva reda stoje na istom mestu.',
      },
    },
    { name: 'summary', type: 'textarea', localized: true },
    {
      name: 'durationMinutes',
      type: 'number',
      min: 0,
      admin: {
        position: 'sidebar',
        description: 'Otprilike koliko traje. Stoji pored naslova.',
      },
    },
    {
      name: 'preview',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Otvorena svima, prijavljenima i neprijavljenima. Dajte je svakoj obuci.',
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
          'Sama lekcija. Prvo tekst, slike i animacije, a snimak je jedan blok među njima.',
      },
    },
    {
      name: 'notes',
      type: 'richText',
      localized: true,
      editor: lexicalEditor({ features: ({ defaultFeatures }) => defaultFeatures }),
      access: { read: staffFieldOnly },
      admin: { description: 'Polaznik ovo ne vidi. Vaše beleške o ovoj lekciji.' },
    },
    searchFields(),
  ],
};
