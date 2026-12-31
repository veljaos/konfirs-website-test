import type { CollectionConfig, Field } from 'payload';
import {
  DEMO_COMPANIES,
  QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
  QUESTION_USES,
  QUESTION_USE_LABELS,
  SUPPORT_LABELS,
  SUPPORT_LEVELS,
} from '@/lib/academy/model';
import { adminOnly, editorOrAdmin, noOne } from '../../access';
import { dayOnlyField } from '../../fields/day';
import { oneCourseOnly, questionGate, caseGate } from '../../hooks/method-gate';

/**
 * What the method is made of: objectives, the question bank, cases and the
 * sources a rule is taken from. `docs/AKADEMIJA-METHODOLOGY.md` says why.
 *
 * None of it is readable from outside. A question carries its answers and a
 * case its solution, so the pages ask the server for exactly what a learner
 * may see, and the API gives a visitor nothing.
 */
const closed = {
  read: editorOrAdmin,
  create: editorOrAdmin,
  update: editorOrAdmin,
  delete: editorOrAdmin,
};

/** The one mark nobody can publish past, Veljko included. */
export const expertReviewField: Field = {
  name: 'needsExpertReview',
  label: 'Čeka stručnu proveru',
  type: 'checkbox',
  defaultValue: false,
  admin: {
    position: 'sidebar',
    description:
      'Uključeno dok neko ko poznaje propis ne pročita tekst. Sa ovom oznakom ništa ne može da se objavi.',
  },
};

export const Objectives: CollectionConfig = {
  slug: 'objectives',
  orderable: true,
  labels: { singular: 'Cilj', plural: 'Ciljevi' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'statement',
    defaultColumns: ['statement', 'course', 'critical'],
    description:
      'Šta polaznik posle obuke ume. Svaka lekcija i svako pitanje pripada tačno jednom cilju.',
  },
  access: closed,
  fields: [
    {
      name: 'statement',
      label: 'Posle ovoga umete da…',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description:
          'Nastavak rečenice, sa glagolom koji može da se proveri: „odredite”, „popunite”, „prepoznate”. Ne: „razumete”, „upoznati ste”.',
      },
    },
    {
      name: 'course',
      label: 'Obuka',
      type: 'relationship',
      relationTo: 'courses',
      required: true,
      index: true,
    },
    {
      name: 'critical',
      label: 'Mora da se položi',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Ko ovaj cilj ne položi, ne polaže ispit, bez obzira na ukupan rezultat.',
      },
    },
  ],
};

const isType =
  (...types: string[]) =>
  (_: unknown, sibling: { type?: string } | undefined) =>
    types.includes(sibling?.type ?? '');

export const Questions: CollectionConfig = {
  slug: 'questions',
  orderable: true,
  labels: { singular: 'Pitanje', plural: 'Pitanja' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'prompt',
    defaultColumns: ['prompt', 'course', 'objective', 'use', 'type', '_status'],
    listSearchableFields: ['prompt'],
    description:
      'Banka pitanja. Izmena ne menja nijedan raniji pokušaj: svaki čuva pitanja onakva kakva su tada bila.',
  },
  // Every wording is kept: an old attempt may have to be explained.
  versions: { drafts: true, maxPerDoc: 0 },
  access: closed,
  hooks: { beforeValidate: [oneCourseOnly, questionGate] },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'course',
          label: 'Obuka',
          type: 'relationship',
          relationTo: 'courses',
          required: true,
          index: true,
          admin: { width: '50%' },
        },
        {
          name: 'objective',
          label: 'Cilj koji proverava',
          type: 'relationship',
          relationTo: 'objectives',
          index: true,
          admin: { width: '50%' },
          filterOptions: ({ data }) =>
            data?.course ? { course: { equals: idOf(data.course) } } : true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'use',
          label: 'Čemu služi',
          type: 'select',
          required: true,
          defaultValue: 'practice',
          index: true,
          options: QUESTION_USES.map((value) => ({ label: QUESTION_USE_LABELS[value], value })),
          admin: {
            width: '50%',
            description: 'Pitanje sa ispita se nigde drugde ne pojavljuje.',
          },
        },
        {
          name: 'type',
          label: 'Vrsta pitanja',
          type: 'select',
          required: true,
          defaultValue: 'single',
          options: QUESTION_TYPES.map((value) => ({ label: QUESTION_TYPE_LABELS[value], value })),
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'case',
      label: 'Slučaj na koji se odnosi',
      type: 'relationship',
      relationTo: 'cases',
      admin: { description: 'Nije obavezno. Opis situacije stoji iznad pitanja.' },
    },
    {
      name: 'document',
      label: 'Dokument uz pitanje',
      type: 'upload',
      relationTo: 'academyFiles',
      admin: { description: 'Nije obavezno. Faktura, bruto bilans ili drugi list koji se čita.' },
    },
    {
      name: 'prompt',
      label: 'Pitanje',
      type: 'textarea',
      required: true,
      localized: true,
      admin: {
        description:
          'Radije situacija nego definicija. Bez „sve navedeno”, bez dvostruke negacije.',
      },
    },
    {
      name: 'points',
      label: 'Poeni',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 0,
    },
    {
      name: 'options',
      label: 'Ponuđeni odgovori',
      type: 'array',
      labels: { singular: 'Odgovor', plural: 'Odgovori' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        condition: isType('single', 'multiple'),
        description: 'Tri dobra su bolja od pet slabih. Pogrešni neka budu stvarne greške.',
      },
      fields: [
        { name: 'text', label: 'Odgovor', type: 'text', required: true, localized: true },
        { name: 'correct', label: 'Tačan', type: 'checkbox', defaultValue: false },
        {
          name: 'feedback',
          label: 'Objašnjenje ovog odgovora',
          type: 'textarea',
          localized: true,
          admin: {
            description: 'I kod pogrešnog: zašto neko tako misli i gde to zaključivanje popušta.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'answerNumber',
          label: 'Tačan broj',
          type: 'number',
          admin: { width: '50%', condition: isType('number') },
        },
        {
          name: 'tolerance',
          label: 'Dozvoljeno odstupanje',
          type: 'number',
          defaultValue: 0,
          min: 0,
          admin: {
            width: '50%',
            condition: isType('number'),
            description: 'Plus ili minus. Nula znači tačno.',
          },
        },
      ],
    },
    {
      name: 'accepted',
      label: 'Prihvaćeni odgovori',
      type: 'array',
      labels: { singular: 'Prihvaćen odgovor', plural: 'Prihvaćeni odgovori' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        condition: isType('text'),
        description: 'Velika i mala slova, kvačice i višak razmaka ne utiču na poređenje.',
      },
      fields: [{ name: 'text', label: 'Odgovor', type: 'text', required: true }],
    },
    {
      name: 'items',
      label: 'Koraci, ispravnim redom',
      type: 'array',
      labels: { singular: 'Korak', plural: 'Koraci' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        condition: isType('order'),
        description: 'Polaznik ih dobija ispremeštane.',
      },
      fields: [{ name: 'text', label: 'Korak', type: 'text', required: true, localized: true }],
    },
    {
      name: 'pairs',
      label: 'Parovi',
      type: 'array',
      labels: { singular: 'Par', plural: 'Parovi' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#PairRow' },
        condition: isType('match', 'classify'),
        description:
          'Kod razvrstavanja više stavki ima istu grupu. Ime grupe upišite svaki put jednako.',
      },
      fields: [
        { name: 'left', label: 'Stavka', type: 'text', required: true, localized: true },
        { name: 'right', label: 'Par ili grupa', type: 'text', required: true, localized: true },
      ],
    },
    {
      name: 'explanation',
      label: 'Objašnjenje rešenja',
      type: 'textarea',
      localized: true,
      admin: {
        description:
          'Kako se dolazi do odgovora. Obavezno kod pitanja bez ponuđenih odgovora. Kod slobodnog odgovora čita ga i predavač kada ocenjuje.',
      },
    },
    expertReviewField,
  ],
};

export const Cases: CollectionConfig = {
  slug: 'cases',
  labels: { singular: 'Slučaj', plural: 'Slučajevi' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'objective', 'supportLevel', '_status'],
    description:
      'Situacije iz prakse, uvek sa izmišljenom firmom. Za svaki cilj odlučivanja bar četiri: rešen, delimičan, samostalan i jedan sa detaljem koji zavarava.',
  },
  versions: { drafts: true, maxPerDoc: 0 },
  access: closed,
  hooks: { beforeValidate: [oneCourseOnly, caseGate] },
  fields: [
    { name: 'title', label: 'Naziv', type: 'text', required: true, localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'course',
          label: 'Obuka',
          type: 'relationship',
          relationTo: 'courses',
          required: true,
          index: true,
          admin: { width: '50%' },
        },
        {
          name: 'objective',
          label: 'Cilj',
          type: 'relationship',
          relationTo: 'objectives',
          index: true,
          admin: { width: '50%' },
          filterOptions: ({ data }) =>
            data?.course ? { course: { equals: idOf(data.course) } } : true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'company',
          label: 'Firma',
          type: 'select',
          required: true,
          defaultValue: DEMO_COMPANIES[0],
          options: DEMO_COMPANIES.map((value) => ({ label: value, value })),
          admin: { width: '50%', description: 'Ista firma kroz celu obuku. Nikada pravi klijent.' },
        },
        {
          name: 'supportLevel',
          label: 'Koliko pomoći daje',
          type: 'select',
          required: true,
          defaultValue: 'worked',
          options: SUPPORT_LEVELS.map((value) => ({ label: SUPPORT_LABELS[value], value })),
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'situation',
      label: 'Situacija',
      type: 'textarea',
      required: true,
      localized: true,
    },
    {
      name: 'documents',
      label: 'Dokumenti',
      type: 'relationship',
      relationTo: 'academyFiles',
      hasMany: true,
    },
    {
      name: 'startOfReasoning',
      label: 'Početak rešenja',
      type: 'textarea',
      localized: true,
      admin: {
        condition: (_, sibling) => sibling?.supportLevel === 'partial',
        description: 'Deo koji polaznik dobija odmah. Ostatak završava sam.',
      },
    },
    {
      name: 'solution',
      label: 'Rešenje',
      type: 'textarea',
      localized: true,
      admin: { description: 'Jedna ili dve rečenice. Polaznik ga vidi tek kada odgovori.' },
    },
    {
      name: 'reasoning',
      label: 'Kako se do njega dolazi',
      type: 'textarea',
      localized: true,
      admin: { description: 'Ceo tok razmišljanja, korak po korak.' },
    },
    {
      name: 'misleadingDetail',
      label: 'Detalj koji zavarava',
      type: 'textarea',
      localized: true,
      admin: { description: 'Nije obavezno. Šta izgleda isto kao u ranijem slučaju, a nije.' },
    },
    expertReviewField,
  ],
};

export const LegalSources: CollectionConfig = {
  slug: 'legalSources',
  labels: { singular: 'Izvor propisa', plural: 'Izvori propisa' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'gazette', 'effectiveFrom', 'verifiedOn', 'reviewBy'],
    description:
      'Propis na koji se lekcije pozivaju. Kada mu istekne rok za pregled, pojavi se u „Za uraditi”.',
  },
  versions: { maxPerDoc: 0 },
  access: closed,
  fields: [
    { name: 'title', label: 'Naziv propisa', type: 'text', required: true, localized: true },
    {
      name: 'gazette',
      label: 'Službeni glasnik',
      type: 'text',
      admin: { description: 'Brojevi, na primer „84/04, 86/04”.' },
    },
    {
      name: 'article',
      label: 'Član',
      type: 'text',
      admin: { description: 'Samo ako ste sigurni. Inače ostavite prazno.' },
    },
    {
      name: 'url',
      label: 'Adresa',
      type: 'text',
      admin: { description: 'Zvanična strana na kojoj propis stoji.' },
      validate: (value: unknown) =>
        !value || /^https:\/\/\S+$/.test(String(value as string))
          ? true
          : 'Cela adresa, sa https:// na početku.',
    },
    dayOnlyField({ name: 'effectiveFrom', label: 'Primenjuje se od' }),
    dayOnlyField({ name: 'verifiedOn', label: 'Provereno dana' }),
    {
      name: 'verifiedBy',
      label: 'Ko je proverio',
      type: 'relationship',
      relationTo: 'authors',
    },
  ],
};

/** What somebody said about a training, at the end and a month later. */
export const CourseSurveys: CollectionConfig = {
  slug: 'courseSurveys',
  labels: { singular: 'Odgovor na anketu', plural: 'Ankete posle obuke' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'id',
    defaultColumns: ['course', 'kind', 'worth', 'used', 'createdAt'],
    description: 'Kratka anketa na kraju obuke i pitanje o primeni posle mesec dana.',
  },
  access: { read: editorOrAdmin, create: noOne, update: noOne, delete: adminOnly },
  fields: [
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    { name: 'enrolment', type: 'relationship', relationTo: 'enrolments', index: true },
    {
      name: 'kind',
      label: 'Kada',
      type: 'select',
      required: true,
      options: [
        { label: 'Na kraju obuke', value: 'end' },
        { label: 'Posle mesec dana', value: 'work' },
      ],
    },
    {
      name: 'worth',
      label: 'Da li je vredelo vremena',
      type: 'select',
      options: [
        { label: 'Da', value: 'yes' },
        { label: 'Delimično', value: 'partly' },
        { label: 'Ne', value: 'no' },
      ],
    },
    {
      name: 'used',
      label: 'Da li je primenjeno na poslu',
      type: 'select',
      options: [
        { label: 'Da', value: 'yes' },
        { label: 'Delimično', value: 'partly' },
        { label: 'Ne', value: 'no' },
      ],
    },
    { name: 'obstacle', label: 'Šta je smetalo', type: 'textarea' },
    { name: 'example', label: 'Primer', type: 'textarea' },
  ],
};

/** Three questions on day 2, 7 and 30 after somebody finished. */
export const FollowUps: CollectionConfig = {
  slug: 'followUps',
  labels: { singular: 'Ponavljanje', plural: 'Ponavljanja' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'id',
    defaultColumns: ['course', 'day', 'dueOn', 'sentAt', 'openedAt', 'score'],
    description:
      'Tri pitanja koja stižu imejlom posle završene obuke. Dani se podešavaju na samoj obuci. Rezultat nikada ne utiče na sertifikat.',
  },
  access: { read: editorOrAdmin, create: noOne, update: adminOnly, delete: adminOnly },
  indexes: [{ fields: ['enrolment', 'day'], unique: true }],
  fields: [
    {
      name: 'enrolment',
      type: 'relationship',
      relationTo: 'enrolments',
      required: true,
      index: true,
    },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'day', label: 'Dan', type: 'number', required: true },
    dayOnlyField({ name: 'dueOn', label: 'Šalje se', index: true, required: true }),
    { name: 'sentAt', label: 'Poslato', type: 'date' },
    { name: 'openedAt', label: 'Otvoreno', type: 'date' },
    { name: 'answeredAt', label: 'Odgovoreno', type: 'date' },
    {
      name: 'expiresAt',
      label: 'Veza važi do',
      type: 'date',
    },
    {
      name: 'token',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false },
    },
    { name: 'attempt', type: 'relationship', relationTo: 'testAttempts' },
    { name: 'score', label: 'Rezultat, u procentima', type: 'number' },
    { name: 'skipped', label: 'Zašto nije poslato', type: 'text' },
  ],
};

function idOf(value: unknown): number {
  return Number(value && typeof value === 'object' ? (value as { id?: unknown }).id : value);
}
