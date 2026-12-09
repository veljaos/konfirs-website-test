import type { CollectionConfig } from 'payload';
import {
  ATTEMPT_STATUSES,
  PROCTORING_LABELS,
  PROCTORING_LEVELS,
  PROCTOR_FLAGS,
  QUESTION_TYPES,
} from '@/lib/academy/model';
import { adminOnly, editorOrAdmin, noOne, ownedByUser } from '../../access';
import { requireProctoringTexts } from '../../hooks/academy-proctoring-guard';

/**
 * A graded test.
 *
 * Questions live on the test as a pool; an attempt draws `drawCount` of them
 * and shuffles both the questions and each question's options. The right
 * answers are on the question and are never sent to the browser: the attempt
 * route sends the prompt and the options, and grading happens on the server.
 */
export const Tests: CollectionConfig = {
  slug: 'tests',
  labels: { singular: 'Test', plural: 'Testovi' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'proctoring', 'passMark', '_status'],
    description: 'A graded test. The proctoring level is set here, per test.',
  },
  versions: { drafts: true },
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
      admin: { description: 'What the test covers and how it works. Shown before it starts.' },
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
          defaultValue: 70,
          min: 0,
          max: 100,
          admin: { width: '50%', description: 'Per cent needed to pass.' },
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
          admin: { width: '33%', description: 'Empty or zero means no limit.' },
        },
        {
          name: 'attemptsAllowed',
          type: 'number',
          required: true,
          defaultValue: 2,
          min: 1,
          admin: { width: '33%' },
        },
        {
          name: 'drawCount',
          type: 'number',
          min: 1,
          admin: {
            width: '33%',
            description: 'How many questions each attempt draws. Empty draws them all.',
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
            description: 'Show the right answers once the attempt is graded.',
          },
        },
        {
          name: 'oneAtATime',
          type: 'checkbox',
          defaultValue: false,
          admin: { width: '50%', description: 'One question per screen, with no going back.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Safe Exam Browser',
      admin: {
        condition: (_, sibling) => sibling?.proctoring === '2',
        description:
          'A locked exam. The Config Key is computed from the configuration we publish; the Browser Exam Key can only come from SEB itself, so it is pasted here, one per platform.',
      },
      fields: [
        {
          name: 'browserExamKeys',
          type: 'array',
          labels: { singular: 'Browser Exam Key', plural: 'Browser Exam Keys' },
          admin: {
            description:
              'Read from SEB Configuration Tool, under Exam. Leave empty to check only the Config Key.',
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
              'Asked for before SEB will quit. Stored hashed in the published configuration.',
          },
        },
      ],
    },
    {
      name: 'questions',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Question', plural: 'Questions' },
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'single',
          options: QUESTION_TYPES.map((value) => ({
            label:
              value === 'single'
                ? 'One right answer'
                : value === 'multiple'
                  ? 'Several right answers'
                  : value === 'number'
                    ? 'A number, within a tolerance'
                    : 'Short text, matched against a list',
            value,
          })),
        },
        { name: 'prompt', type: 'textarea', required: true, localized: true },
        {
          name: 'points',
          type: 'number',
          required: true,
          defaultValue: 1,
          min: 0,
        },
        {
          name: 'options',
          type: 'array',
          labels: { singular: 'Option', plural: 'Options' },
          admin: {
            condition: (_, sibling) => sibling?.type === 'single' || sibling?.type === 'multiple',
          },
          fields: [
            { name: 'text', type: 'text', required: true, localized: true },
            { name: 'correct', type: 'checkbox', defaultValue: false },
          ],
        },
        {
          name: 'answerNumber',
          type: 'number',
          admin: { condition: (_, sibling) => sibling?.type === 'number' },
        },
        {
          name: 'tolerance',
          type: 'number',
          defaultValue: 0,
          min: 0,
          admin: {
            condition: (_, sibling) => sibling?.type === 'number',
            description: 'Plus or minus. Zero means exactly.',
          },
        },
        {
          name: 'accepted',
          type: 'array',
          labels: { singular: 'Accepted answer', plural: 'Accepted answers' },
          admin: {
            condition: (_, sibling) => sibling?.type === 'text',
            description: 'Case, accents and extra spaces are ignored when matching.',
          },
          fields: [{ name: 'text', type: 'text', required: true }],
        },
        {
          name: 'explanation',
          type: 'textarea',
          localized: true,
          admin: { description: 'Shown with the right answer, if the test shows answers.' },
        },
      ],
    },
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
    description: 'Attempts, and the queue of the ones a proctor flagged.',
  },
  access: { read: ownedByUser('user'), create: noOne, update: editorOrAdmin, delete: adminOnly },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'test', type: 'relationship', relationTo: 'tests', required: true, index: true },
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
            ? 'Being taken'
            : value === 'submitted'
              ? 'Graded'
              : value === 'review'
                ? 'Waiting to be looked at'
                : value === 'accepted'
                  ? 'Accepted after review'
                  : 'Annulled after review',
        value,
      })),
    },
    { name: 'startedAt', type: 'date', required: true, admin: { readOnly: true } },
    {
      name: 'dueAt',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'Written when the attempt starts. The server reads this, never the browser.',
      },
    },
    { name: 'submittedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'drawn',
      type: 'json',
      admin: { readOnly: true, description: 'The questions drawn and the order of their options.' },
    },
    { name: 'answers', type: 'json', admin: { readOnly: true } },
    { name: 'score', type: 'number', min: 0, max: 100, admin: { readOnly: true } },
    { name: 'passed', type: 'checkbox', defaultValue: false, admin: { readOnly: true } },
    {
      name: 'proctoring',
      type: 'group',
      label: 'Watched test',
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
            description: 'The exact words the learner agreed to, kept as they were on the day.',
          },
        },
        { name: 'userAgent', type: 'text', admin: { readOnly: true } },
        { name: 'screens', type: 'number', admin: { readOnly: true } },
        { name: 'displaySurface', type: 'text', admin: { readOnly: true } },
        {
          name: 'sebVerified',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            readOnly: true,
            description: 'The Safe Exam Browser keys checked out on every request.',
          },
        },
      ],
    },
    {
      name: 'events',
      type: 'array',
      labels: { singular: 'Event', plural: 'Timeline' },
      admin: { readOnly: true, description: 'What the proctor saw, in order.' },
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
