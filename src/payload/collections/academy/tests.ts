import { acceptedTextsField } from '../../fields/accepted-texts';
import type { CollectionConfig, Field } from 'payload';
import {
  ATTEMPT_STATUSES,
  ATTEMPT_USES,
  ATTEMPT_USE_LABELS,
  DEFAULT_PASS_MARK,
  PROCTORING_LABELS,
  PROCTORING_LEVELS,
  PROCTOR_FLAGS,
} from '@/lib/academy/model';
import { adminOnly, editorOrAdmin, noOne, ownedByUser } from '../../access';
import { staffFieldOnly } from '../../access/academy';
import { requireProctoringTexts } from '../../hooks/academy-proctoring-guard';

/**
 * The questions as they stood on a test before there was a bank.
 *
 * Nothing draws from here any more. The rows, and the older versions of them,
 * are what an attempt from before the bank is explained by, so they stay.
 */
const questionsBefore: Field = {
  name: 'questions',
  type: 'array',
  admin: { hidden: true, readOnly: true },
  fields: [
    {
      name: 'type',
      type: 'select',
      options: ['single', 'multiple', 'number', 'text'].map((value) => ({ label: value, value })),
    },
    { name: 'prompt', type: 'textarea', localized: true },
    { name: 'points', type: 'number' },
    {
      name: 'options',
      type: 'array',
      fields: [
        { name: 'text', type: 'text', localized: true },
        { name: 'correct', type: 'checkbox' },
      ],
    },
    { name: 'answerNumber', type: 'number' },
    { name: 'tolerance', type: 'number' },
    { name: 'accepted', type: 'array', fields: [{ name: 'text', type: 'text' }] },
    { name: 'explanation', type: 'textarea', localized: true },
  ],
};

/**
 * A graded test: the rules of an exam.
 *
 * The questions are in the bank. An attempt draws `drawCount` of them,
 * spread over the objectives, shuffles them and keeps its own copy. The right
 * answers are never sent to the browser: the attempt route sends the prompt
 * and the options, and grading happens on the server.
 */
export const Tests: CollectionConfig = {
  slug: 'tests',
  labels: { singular: 'Test', plural: 'Testovi' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'proctoring', 'passMark', '_status'],
    description: 'Test koji se ocenjuje. Nivo nadzora se bira ovde, za svaki test posebno.',
  },
  versions: { drafts: true, maxPerDoc: 0 },
  access: {
    read: editorOrAdmin,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: { beforeValidate: [requireProctoringTexts] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', index: true },
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      admin: { description: 'Šta test obuhvata i kako radi. Stoji pre početka.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'proctoring',
          type: 'select',
          required: true,
          defaultValue: '0',
          options: PROCTORING_LEVELS.map((value) => ({
            label: PROCTORING_LABELS[value],
            value: String(value),
          })),
          admin: { width: '50%' },
        },
        {
          name: 'passMark',
          type: 'number',
          required: true,
          defaultValue: DEFAULT_PASS_MARK,
          min: 0,
          max: 100,
          admin: { width: '50%', description: 'Procenat potreban za prolaz.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'timeLimitMinutes',
          type: 'number',
          min: 0,
          admin: { width: '33%', description: 'Prazno ili nula znači bez ograničenja.' },
        },
        {
          name: 'attemptsAllowed',
          type: 'number',
          required: true,
          defaultValue: 2,
          min: 1,
          admin: {
            width: '33%',
            description: 'Još jedan pokušaj jednom polazniku dajete na njegovoj prijavi.',
          },
        },
        {
          name: 'drawCount',
          type: 'number',
          min: 1,
          admin: {
            width: '33%',
            description: 'Koliko pitanja izvlači svaki pokušaj. Prazno izvlači sva.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'showAnswers',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            width: '50%',
            description:
              'Prikažite tačne odgovore kada se pokušaj oceni. Vide se i dok polaznik ima još pokušaja.',
          },
        },
        {
          name: 'oneAtATime',
          type: 'checkbox',
          defaultValue: false,
          admin: { width: '50%', description: 'Jedno pitanje po ekranu, bez vraćanja nazad.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Safe Exam Browser',
      admin: {
        condition: (_, sibling) => sibling?.proctoring === '2',
        description:
          'Zaključan ispit. Config Key se računa iz konfiguracije koju objavljujemo, a Browser Exam Key može da da samo SEB, pa se nalepi ovde, po jedan za svaku platformu.',
      },
      fields: [
        {
          name: 'browserExamKeys',
          type: 'array',
          labels: { singular: 'Browser Exam Key', plural: 'Browser Exam Keys' },
          admin: {
            description:
              'Pročitajte ga u SEB Configuration Tool, pod Exam. Ostavite prazno da bi se proveravao samo Config Key.',
          },
          fields: [
            { name: 'platform', type: 'text', admin: { description: 'Windows, macOS, iPad.' } },
            { name: 'key', type: 'text', required: true },
          ],
        },
        {
          name: 'quitPassword',
          type: 'text',
          admin: {
            description:
              'Traži se pre nego što SEB pristane da se zatvori. U objavljenoj konfiguraciji stoji kao otisak.',
          },
        },
      ],
    },
    {
      name: 'bank',
      label: 'Samo ova pitanja',
      type: 'relationship',
      relationTo: 'questions',
      hasMany: true,
      filterOptions: { use: { equals: 'exam' } },
      admin: {
        description:
          'Prazno: test bira iz svih objavljenih pitanja ove obuke koja služe za ispit, ravnomerno po ciljevima. Popunite samo kada jedna obuka ima više testova.',
      },
    },
    questionsBefore,
  ],
};

/**
 * One attempt at one test.
 *
 * The questions drawn, the order they were drawn in and the deadline are all
 * written here when the attempt starts, so a reloaded page gets the same test
 * and a clock the browser cannot argue with. Answers are graded on submit.
 *
 * An attempt a proctor flagged goes to `review` and stays there until a
 * person decides. Nothing in this collection fails an attempt by itself.
 */
export const TestAttempts: CollectionConfig = {
  slug: 'testAttempts',
  labels: { singular: 'Pokušaj', plural: 'Pokušaji' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'id',
    defaultColumns: ['user', 'test', 'status', 'score', 'passed', 'submittedAt'],
    description: 'Pokušaji, i red onih koje je nadzor označio.',
  },
  access: { read: ownedByUser('user'), create: noOne, update: editorOrAdmin, delete: adminOnly },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    {
      name: 'use',
      label: 'Šta je to bilo',
      type: 'select',
      required: true,
      defaultValue: 'exam',
      index: true,
      options: ATTEMPT_USES.map((value) => ({ label: ATTEMPT_USE_LABELS[value], value })),
    },
    { name: 'test', type: 'relationship', relationTo: 'tests', index: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', index: true },
    { name: 'module', type: 'relationship', relationTo: 'courseModules' },
    { name: 'enrolment', type: 'relationship', relationTo: 'enrolments', index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'started',
      index: true,
      options: ATTEMPT_STATUSES.map((value) => ({
        label:
          value === 'started'
            ? 'U toku'
            : value === 'submitted'
              ? 'Ocenjeno'
              : value === 'review'
                ? 'Čeka pregled'
                : value === 'accepted'
                  ? 'Prihvaćeno posle pregleda'
                  : 'Poništeno posle pregleda',
        value,
      })),
    },
    { name: 'startedAt', type: 'date', required: true, admin: { readOnly: true } },
    {
      name: 'dueAt',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'Upisuje se kada pokušaj počne. Čita ga server, nikada pregledač.',
      },
    },
    { name: 'submittedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'drawn',
      type: 'json',
      admin: { hidden: true, readOnly: true },
    },
    {
      name: 'asked',
      label: 'Pitanja kakva je osoba dobila',
      type: 'json',
      access: { read: staffFieldOnly },
      admin: {
        readOnly: true,
        description:
          'Zapisano u trenutku kada je pokušaj počeo, sa ponuđenim i tačnim odgovorima. Kasnija izmena pitanja ovo ne menja.',
      },
    },
    {
      name: 'askedFrom',
      label: 'Odakle je zapis pitanja',
      type: 'select',
      defaultValue: 'start',
      options: [
        { label: 'Zapisano kada je pokušaj počeo', value: 'start' },
        { label: 'Naknadno, iz verzije testa koja je tada važila', value: 'version' },
        { label: 'Naknadno, a ne može da se utvrdi da je baš ovo bilo', value: 'unknown' },
      ],
      admin: { readOnly: true },
    },
    {
      name: 'passMark',
      label: 'Prag koji je tada važio',
      type: 'number',
      admin: { readOnly: true },
    },
    {
      name: 'byObjective',
      label: 'Rezultat po ciljevima',
      type: 'json',
      admin: { readOnly: true },
    },
    {
      name: 'given',
      label: 'Poeni za slobodne odgovore',
      type: 'json',
      admin: { readOnly: true, description: 'Daje ih predavač na strani „Nadzirani ispiti”.' },
    },
    {
      name: 'waitsForReading',
      label: 'Čeka da ga predavač pročita',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { readOnly: true },
    },
    { name: 'answers', type: 'json', admin: { readOnly: true } },
    { name: 'score', type: 'number', min: 0, max: 100, admin: { readOnly: true } },
    { name: 'passed', type: 'checkbox', defaultValue: false, admin: { readOnly: true } },
    {
      name: 'proctoring',
      type: 'group',
      label: 'Nadziran test',
      fields: [
        {
          name: 'level',
          type: 'select',
          defaultValue: '0',
          options: PROCTORING_LEVELS.map((value) => ({
            label: String(value),
            value: String(value),
          })),
          admin: { readOnly: true },
        },
        { name: 'consentAt', type: 'date', admin: { readOnly: true } },
        {
          name: 'consentText',
          type: 'textarea',
          admin: {
            readOnly: true,
            description:
              'Tačne reči na koje je polaznik pristao, sačuvane onakve kakve su bile tog dana.',
          },
        },
        acceptedTextsField(),
        { name: 'userAgent', type: 'text', admin: { readOnly: true } },
        { name: 'screens', type: 'number', admin: { readOnly: true } },
        { name: 'displaySurface', type: 'text', admin: { readOnly: true } },
        {
          name: 'sebVerified',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            readOnly: true,
            description: 'Ključevi Safe Exam Browsera, provereni na svakom zahtevu.',
          },
        },
      ],
    },
    {
      name: 'events',
      type: 'array',
      labels: { singular: 'Događaj', plural: 'Redosled' },
      admin: { readOnly: true, description: 'Šta je nadzor video, redom.' },
      fields: [
        { name: 'at', type: 'number', required: true },
        {
          name: 'flag',
          type: 'select',
          required: true,
          options: PROCTOR_FLAGS.map((value) => ({ label: value, value })),
        },
        { name: 'seconds', type: 'number' },
        { name: 'detail', type: 'text' },
      ],
    },
    {
      name: 'review',
      type: 'group',
      fields: [
        { name: 'decidedBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
        { name: 'decidedAt', type: 'date', admin: { readOnly: true } },
        { name: 'reason', type: 'textarea' },
      ],
    },
  ],
};
