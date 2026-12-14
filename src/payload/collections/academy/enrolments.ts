import type { CollectionConfig } from 'payload';
import { ENROLMENT_SOURCES } from '@/lib/academy/model';
import { adminOnly, editorOrAdmin, noOne, ownedByUser } from '../../access';
import { joinLinkRead, liveSessionRead, staffFieldOnly } from '../../access/academy';
import { attendanceRecount } from '../../hooks/attendance-recount';

/**
 * One person enrolled in one training.
 *
 * It is the only thing that grants access to a lesson, a video token, a test
 * or a document, which is why it is written by server code and never by a
 * form: `create` is closed through the API and every path that makes one goes
 * through lib/academy/enrol.
 *
 * `progress` is a cached per cent so that "Moje obuke" does not have to count
 * lessons for every row. The count itself lives in lessonProgress.
 */
export const Enrolments: CollectionConfig = {
  slug: 'enrolments',
  labels: { singular: 'Prijava na obuku', plural: 'Prijave na obuke' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'id',
    defaultColumns: ['user', 'course', 'status', 'progress', 'completedAt'],
    description: 'Who is enrolled in what. Created by the site; an admin may add one by hand.',
  },
  access: {
    read: ownedByUser('user'),
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: adminOnly,
  },
  indexes: [{ fields: ['user', 'course'], unique: true }],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'free',
      options: ENROLMENT_SOURCES.map((value) => ({
        label:
          value === 'free'
            ? 'A free training'
            : value === 'order'
              ? 'Paid, their own order'
              : value === 'seat'
                ? 'A seat their company bought'
                : 'Added by hand in the admin',
        value,
      })),
    },
    { name: 'order', type: 'relationship', relationTo: 'orders' },
    { name: 'seat', type: 'relationship', relationTo: 'courseSeats' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'active',
      options: [
        { label: 'In progress', value: 'active' },
        { label: 'Finished', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      index: true,
    },
    { name: 'enrolledAt', type: 'date', required: true, admin: { readOnly: true } },
    { name: 'completedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'progress',
      type: 'number',
      defaultValue: 0,
      min: 0,
      max: 100,
      admin: {
        readOnly: true,
        description: 'Per cent of the lessons done. Recounted when a lesson is finished.',
      },
    },
    {
      name: 'lastLesson',
      type: 'relationship',
      relationTo: 'lessons',
      admin: { readOnly: true, description: 'Where the player picks up.' },
    },
    { name: 'notes', type: 'textarea', admin: { description: 'Only staff read this.' } },
    {
      name: 'actions',
      type: 'ui',
      admin: {
        components: { Field: '@/payload/components/enrolment-actions#EnrolmentActions' },
      },
    },
  ],
};

/**
 * How far a learner got in one lesson.
 *
 * `videoSeconds` is where the player resumes; `watchedRatio` is the share of
 * the video actually watched, counted from the seconds that were played and
 * not from where the handle was dragged to, which is what makes the ninety
 * per cent rule mean anything.
 */
export const LessonProgress: CollectionConfig = {
  slug: 'lessonProgress',
  labels: { singular: 'Napredak u lekciji', plural: 'Napredak u lekcijama' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'id',
    defaultColumns: ['enrolment', 'lesson', 'status', 'watchedRatio', 'completedAt'],
    hidden: ({ user }) => !(user as { roles?: string[] } | null)?.roles?.includes('admin'),
  },
  access: { read: adminOnly, create: noOne, update: noOne, delete: adminOnly },
  indexes: [{ fields: ['enrolment', 'lesson'], unique: true }],
  fields: [
    {
      name: 'enrolment',
      type: 'relationship',
      relationTo: 'enrolments',
      required: true,
      index: true,
    },
    { name: 'lesson', type: 'relationship', relationTo: 'lessons', required: true, index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'started',
      options: [
        { label: 'Started', value: 'started' },
        { label: 'Done', value: 'completed' },
      ],
    },
    { name: 'videoSeconds', type: 'number', defaultValue: 0, min: 0 },
    { name: 'watchedSeconds', type: 'number', defaultValue: 0, min: 0 },
    { name: 'watchedRatio', type: 'number', defaultValue: 0, min: 0, max: 1 },
    { name: 'startedAt', type: 'date' },
    { name: 'completedAt', type: 'date' },
  ],
};

/**
 * One seat a company bought, before and after somebody takes it.
 *
 * A seat exists from the moment the order is paid, which is what makes the
 * arithmetic honest: seats bought is a count of rows, seats free is the rows
 * with no learner on them, and nothing has to be kept in step by hand.
 */
export const CourseSeats: CollectionConfig = {
  slug: 'courseSeats',
  labels: { singular: 'Mesto', plural: 'Mesta' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'email',
    defaultColumns: ['email', 'course', 'buyer', 'status', 'acceptedAt'],
    description: 'Seats bought by a company, and who is sitting in them.',
  },
  access: {
    read: ({ req }) => {
      const viewer = req.user as { id?: unknown; roles?: string[] } | null;
      if (!viewer) return false;
      if (viewer.roles?.includes('admin') || viewer.roles?.includes('editor')) return true;
      // A buyer sees the seats they paid for; a learner sees their own.
      return {
        or: [{ buyer: { equals: viewer.id } }, { user: { equals: viewer.id } }],
      } as never;
    },
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: adminOnly,
  },
  fields: [
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    { name: 'order', type: 'relationship', relationTo: 'orders', required: true, index: true },
    {
      name: 'buyer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      admin: { description: 'Who paid, and who hands the seats out.' },
    },
    {
      name: 'email',
      type: 'text',
      admin: {
        description:
          'Who the seat was offered to. Empty means a seat nobody has been invited to yet.',
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: { description: 'Who took it.' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'free',
      options: [
        { label: 'Not given out', value: 'free' },
        { label: 'Invited', value: 'invited' },
        { label: 'Taken', value: 'accepted' },
        { label: 'Withdrawn', value: 'revoked' },
      ],
      index: true,
    },
    {
      name: 'token',
      type: 'text',
      index: true,
      admin: {
        readOnly: true,
        description: 'Signs the invitation link. Cleared once the seat is taken.',
      },
    },
    { name: 'invitedAt', type: 'date', admin: { readOnly: true } },
    { name: 'acceptedAt', type: 'date', admin: { readOnly: true } },
  ],
};

/**
 * A live session: one appointment, with the link and the attendance list.
 *
 * The join link is pasted here by hand, because Google Meet is the default
 * and a pasted link needs nothing configured. When a Google Workspace key is
 * set the link is created through the Calendar API instead, and `meetEventId`
 * is what lets us find that appointment again.
 */
export const LiveSessions: CollectionConfig = {
  slug: 'liveSessions',
  labels: { singular: 'Živa sesija', plural: 'Žive sesije' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'title',
    defaultColumns: ['title', 'course', 'startsAt', 'joinLink'],
  },
  defaultSort: 'startsAt',
  access: {
    read: liveSessionRead,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: { afterChange: [attendanceRecount] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    {
      name: 'startsAt',
      type: 'date',
      required: true,
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        description: 'A moment, not a day: the time matters.',
      },
    },
    { name: 'endsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    {
      name: 'joinLink',
      type: 'text',
      access: { read: joinLinkRead },
      admin: {
        description:
          'Pasted here, or created through Google Calendar when a Workspace key is configured. Only an enrolled learner sees it, and only from thirty minutes before the start.',
      },
    },
    {
      name: 'meetEventId',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'The Calendar event, when the link was made through the API.',
      },
    },
    {
      name: 'recordingLesson',
      type: 'relationship',
      relationTo: 'lessons',
      admin: { description: 'The lesson the recording was added to afterwards.' },
    },
    {
      name: 'attendance',
      type: 'array',
      labels: { singular: 'Attendee', plural: 'Attendance' },
      access: { read: staffFieldOnly },
      admin: {
        description:
          'Who was there. Tick a box, or import a list of e-mail addresses with the button above.',
      },
      fields: [
        { name: 'user', type: 'relationship', relationTo: 'users', required: true },
        { name: 'present', type: 'checkbox', defaultValue: true },
        { name: 'note', type: 'text' },
      ],
    },
  ],
};
