import type { CollectionConfig, Field } from 'payload';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import {
  COMPLETION_LABELS,
  COMPLETION_RULES,
  DOCUMENT_KINDS,
  DOCUMENT_LABELS,
  FORMAT_LABELS,
  KIND_LABELS,
  DEFAULT_PASS_MARK,
  LESSON_ORDERS,
  LESSON_TYPES,
  LESSON_TYPE_LABELS,
  PRICING_KINDS,
  TRAINING_FORMATS,
  TRAINING_KINDS,
} from '@/lib/academy/model';
import { LESSON_BLOCKS } from '@/payload/blocks/lesson';
import { accessField, placeholderField, seoField, siteField, slugField } from '../../fields/common';
import { dayOnlyField } from '../../fields/day';
import { relationId } from '@/lib/payload/ids';
import { editorOrAdmin } from '../../access';
import { lessonRead, offeredOrStaff, staffFieldOnly } from '../../access/academy';
import { uniqueSlugPerSiteAndLocale } from '../../hooks/unique-slug';
import { notifyWaitlist } from '../../hooks/academy-waitlist';
import { lessonPublishGuard } from '../../hooks/lesson-publish-guard';
import { noPlaceholderWhenPublished, trainingNeedsALesson } from '../../hooks/publish-guards';
import { searchFields } from '../../fields/search';
import { dropPrices, firstPrice, renamePrices } from '../../hooks/prices';
import { pricesField } from '../catalogue';
import {
  courseGate,
  fillTemplate,
  lessonGate,
  logOverride,
  oneCourseOnly,
  reachOfChange,
} from '../../hooks/method-gate';
import { expertReviewField } from './method';
import { treatmentField } from '../../fields/treatment';

/** The one place a training's lessons are gated, so the rule reads once. */
const sampleField: Field = {
  name: 'sample',
  type: 'checkbox',
  defaultValue: false,
  admin: {
    position: 'sidebar',
    description:
      'Primer iz početnog punjenja. Posetioci ga ne vide i ne mogu da se prijave; vidi ga samo osoblje.',
  },
};

/** Publishing past a gap: a written reason, which is kept. */
const gateReasonField: Field = {
  name: 'gateReason',
  label: 'Objavljujem i pored toga, jer',
  type: 'textarea',
  admin: {
    position: 'sidebar',
    description:
      'Samo administrator. Preskače uslove sa spiska, a razlog ostaje zapisan u „Izmene podešavanja”. Stručna provera ne može da se preskoči.',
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
  versions: { drafts: true, maxPerDoc: 0 },
  access: {
    read: offeredOrStaff,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: {
    beforeValidate: [
      uniqueSlugPerSiteAndLocale('courses'),
      noPlaceholderWhenPublished,
      courseGate,
      trainingNeedsALesson,
    ],
    afterChange: [notifyWaitlist, firstPrice, renamePrices, logOverride('courses')],
    beforeDelete: [dropPrices],
  },
  fields: [
    siteField({ defaultValue: 'akademija' }),
    slugField(),
    placeholderField(),
    sampleField,
    {
      name: 'method',
      type: 'ui',
      admin: { components: { Field: '@/payload/components/method-state#MethodState' } },
    },
    expertReviewField,
    gateReasonField,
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
              name: 'outcome',
              label: 'Ishod obuke',
              type: 'textarea',
              localized: true,
              admin: {
                description:
                  'Jedna rečenica koja počinje sa „Posle ovoga umete da”. Pojedinačni ciljevi se upisuju u Ciljevi.',
              },
            },
            {
              name: 'forWhom',
              type: 'textarea',
              localized: true,
              admin: { description: 'Za koga je, njihovim rečima.' },
            },
            {
              name: 'notForWhom',
              label: 'Za koga nije',
              type: 'textarea',
              localized: true,
              admin: {
                description: 'Ko ovde neće dobiti ono što traži. Štedi novac obema stranama.',
              },
            },
            {
              name: 'needs',
              label: 'Šta treba pre početka',
              type: 'textarea',
              localized: true,
              admin: {
                description: 'Predznanje, nalog, sertifikat, oprema. Prazno se ne prikazuje.',
              },
            },
            {
              name: 'takeaway',
              label: 'Šta polaznik nosi sa sobom',
              type: 'textarea',
              localized: true,
              admin: { description: 'Na primer: kontrolna lista na jednoj strani.' },
            },
            {
              name: 'level',
              label: 'Nivo',
              type: 'select',
              options: [
                { label: 'Za početak', value: 'beginner' },
                { label: 'Za one koji to već rade', value: 'working' },
                { label: 'Za iskusne', value: 'experienced' },
              ],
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
                description:
                  'Prikazuje se samo dok obuka nema nijedan red u zbirci Ciljevi. Prazno je u redu.',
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
            pricesField,
            treatmentField,
            {
              name: 'accessNote',
              label: 'Koliko dugo traje pristup',
              type: 'text',
              localized: true,
              admin: {
                description:
                  'Rečenica na strani obuke. Obuka koja se plaća ne može da se objavi bez nje.',
              },
            },
            {
              name: 'correctionsNote',
              label: 'Kasnije izmene propisa',
              type: 'text',
              localized: true,
              defaultValue: 'Ispravke zbog izmene propisa dobijaju svi koji imaju pristup.',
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
                label:
                  value === 'free'
                    ? 'Bilo kojim redom'
                    : 'Jedna po jedna, sledeća se otvara posle prethodne',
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
                  defaultValue: DEFAULT_PASS_MARK,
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
              name: 'followUpDays',
              label: 'Ponavljanje posle završetka, dana',
              type: 'array',
              labels: { singular: 'Dan', plural: 'Dani' },
              defaultValue: [{ day: 2 }, { day: 7 }, { day: 30 }],
              maxRows: 6,
              admin: {
                components: { RowLabel: '@/payload/components/row-label#FollowUpRow' },
                description:
                  'Tog dana polaznik dobija imejl sa tri pitanja. Poslednji put ga pitamo i da li je naučeno primenio. Prazno, ne šalje se ništa.',
              },
              fields: [
                {
                  name: 'day',
                  label: 'Dan posle završetka',
                  type: 'number',
                  min: 1,
                  required: true,
                },
              ],
            },
            {
              name: 'moduleCheckCount',
              label: 'Pitanja u proveri celine',
              type: 'number',
              min: 0,
              max: 20,
              defaultValue: 6,
              admin: {
                description:
                  'Posle svake celine, iz pitanja za vežbu. Bar trećina je iz ranijih celina. Nula znači bez provere.',
              },
            },
            {
              name: 'lawDated',
              label: 'Sertifikat navodi datum propisa',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description:
                  'Dodaje rečenicu „Sadržaj je usklađen sa propisima na dan…”, sa datumom iz polja „Sadržaj proveren dana”.',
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
        {
          label: 'Provera sadržaja',
          fields: [
            {
              name: 'responsible',
              label: 'Ko odgovara za sadržaj',
              type: 'relationship',
              relationTo: 'authors',
              admin: { description: 'Sme da bude i autor obuke.' },
            },
            dayOnlyField({
              name: 'verifiedOn',
              label: 'Sadržaj proveren dana',
              admin: { description: 'Stoji na strani obuke.' },
            }),
            {
              name: 'pilot',
              label: 'Proba pre prve prodaje',
              type: 'array',
              labels: { singular: 'Učesnik', plural: 'Učesnici' },
              admin: {
                components: { RowLabel: '@/payload/components/row-label#TextRow' },
                description:
                  'Od tri do pet ljudi prođe obuku pre prve prodaje. Zapišite gde su stali i šta su pogrešno razumeli. Bez imena.',
              },
              fields: [
                { name: 'text', label: 'Ko, bez imena', type: 'text', required: true },
                { name: 'stopped', label: 'Gde je stao', type: 'text' },
                { name: 'misread', label: 'Šta je pogrešno razumeo', type: 'textarea' },
              ],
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
  // Whoever has started keeps the lesson they started with, so no wording is
  // ever thrown away.
  versions: { drafts: true, maxPerDoc: 0 },
  access: {
    read: lessonRead,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: {
    beforeValidate: [
      uniqueSlugPerSiteAndLocale('lessons'),
      lessonPublishGuard,
      oneCourseOnly,
      lessonGate,
    ],
    beforeChange: [fillTemplate, reachOfChange],
    afterChange: [logOverride('lessons')],
  },
  fields: [
    siteField({ defaultValue: 'akademija' }),
    slugField(),
    placeholderField(),
    expertReviewField,
    gateReasonField,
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
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          label: 'Vrsta lekcije',
          type: 'select',
          options: LESSON_TYPES.map((value) => ({ label: LESSON_TYPE_LABELS[value], value })),
          admin: {
            width: '50%',
            description:
              'Postupak: radi se određenim redom. Novina: promenilo se pravilo. Odlučivanje: procenjuje se situacija. Sve drugo je pojam. Kada je telo lekcije prazno, čuvanje nacrta slaže blokove za tu vrstu.',
          },
        },
        {
          name: 'objective',
          label: 'Cilj lekcije',
          type: 'relationship',
          relationTo: 'objectives',
          index: true,
          admin: { width: '50%', description: 'Tačno jedan. Ciljevi se upisuju u zbirci Ciljevi.' },
          filterOptions: ({ data }) =>
            data?.course ? { course: { equals: relationId(data.course) ?? 0 } } : true,
        },
      ],
    },
    {
      name: 'after',
      label: 'Lekcije koje treba proći pre ove',
      type: 'relationship',
      relationTo: 'lessons',
      hasMany: true,
      admin: { description: 'Nije obavezno. Na strani stoje kao veze.' },
    },
    {
      type: 'collapsible',
      label: 'Propis',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'statesRule',
          label: 'Lekcija navodi pravilo iz propisa',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Kod vrste „Novina u propisu” podrazumeva se.' },
        },
        {
          name: 'legalSources',
          label: 'Izvori',
          type: 'relationship',
          relationTo: 'legalSources',
          hasMany: true,
        },
        {
          type: 'row',
          fields: [
            dayOnlyField({
              name: 'effectiveFrom',
              label: 'Pravilo važi od',
              admin: { width: '50%' },
            }),
            dayOnlyField({
              name: 'verifiedOn',
              label: 'Provereno dana',
              admin: { width: '50%' },
            }),
          ],
        },
        {
          name: 'verifiedBy',
          label: 'Ko je proverio',
          type: 'relationship',
          relationTo: 'authors',
          admin: { description: 'Sme da bude i autor.' },
        },
        {
          name: 'yearlyAmounts',
          label: 'Snimak navodi iznose koji se menjaju iz godine u godinu',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Ispod naslova tada piše: „Iznosi se menjaju iz godine u godinu.”',
          },
        },
      ],
    },
    {
      name: 'reach',
      label: 'Ko dobija ovu izmenu',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'Samo novi polaznici', value: 'new' },
        { label: 'Svi, sitna ispravka', value: 'fix' },
        { label: 'Svi, ispravka propisa, i javi im', value: 'correction' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Ko je već počeo, ostaje na lekciji koju je zatekao. Izbor važi za jedno objavljivanje.',
      },
    },
    {
      name: 'firstPublishedAt',
      label: 'Prvi put objavljeno',
      type: 'date',
      admin: { hidden: true },
    },
    { name: 'forEveryoneFrom', label: 'Ispravka za sve od', type: 'date', admin: { hidden: true } },
    {
      name: 'tellLearnersFrom',
      label: 'Javiti polaznicima od',
      type: 'date',
      admin: { hidden: true },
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
