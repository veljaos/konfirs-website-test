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
    description: 'Ko je prijavljen na šta. Pravi ih sajt, a administrator može da doda i ručno.',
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
                : value === 'subscription'
                  ? 'Uz godišnji paket'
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
        { label: 'U toku', value: 'active' },
        { label: 'Završeno', value: 'completed' },
        { label: 'Otkazano', value: 'cancelled' },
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
        description: 'Procenat završenih lekcija. Računa se ponovo kada se lekcija završi.',
      },
    },
    {
      name: 'lastLesson',
      type: 'relationship',
      relationTo: 'lessons',
      admin: { readOnly: true, description: 'Mesto na kome plejer nastavlja.' },
    },
    {
      name: 'contentAsOf',
      label: 'Izdanje obuke',
      type: 'date',
      admin: {
        description:
          'Polaznik radi obuku onakvu kakva je bila ovog trenutka. Ispravke koje ste označili za sve ipak dobija.',
      },
    },
    {
      name: 'optionalLessons',
      label: 'Lekcije koje ne mora da radi',
      type: 'relationship',
      relationTo: 'lessons',
      hasMany: true,
      admin: { description: 'Upisuje uvodna provera, za ciljeve koje polaznik već ume.' },
    },
    {
      name: 'extraAttempts',
      label: 'Dodatni pokušaji na ispitu',
      type: 'number',
      min: 0,
      max: 20,
      defaultValue: 0,
      admin: { description: 'Preko broja koji piše na testu, samo za ovu osobu.' },
    },
    {
      name: 'unwatched',
      label: 'Polaže bez snimanja',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Za polaznika koji ne želi da ga snima program. Ispit mu se otvara bez kamere i ekrana, pa ga polaže pred Vama, u terminu koji ste dogovorili. Uključite pred početak, isključite kada završi.',
      },
    },
    {
      name: 'followUpsOff',
      label: 'Ne želi pitanja posle obuke',
      type: 'checkbox',
      defaultValue: false,
    },
    { name: 'notes', type: 'textarea', admin: { description: 'Ovo čita samo osoblje.' } },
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
        { label: 'Započeto', value: 'started' },
        { label: 'Završeno', value: 'completed' },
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
    description: 'Mesta koja je kupila firma, i ko ih zauzima.',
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
      admin: { description: 'Ko je platio i ko deli mesta.' },
    },
    {
      name: 'email',
      type: 'text',
      admin: {
        description: 'Kome je mesto ponuđeno. Prazno znači da niko još nije pozvan.',
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: { description: 'Ko ga je prihvatio.' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'free',
      options: [
        { label: 'Nije podeljeno', value: 'free' },
        { label: 'Pozvan', value: 'invited' },
        { label: 'Prihvaćeno', value: 'accepted' },
        { label: 'Povučeno', value: 'revoked' },
      ],
      index: true,
    },
    {
      name: 'token',
      type: 'text',
      index: true,
      admin: {
        readOnly: true,
        description: 'Potpisuje link iz pozivnice. Briše se kada se mesto zauzme.',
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
        description: 'Trenutak, ne dan: vreme je bitno.',
      },
    },
    { name: 'endsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    {
      name: 'joinLink',
      type: 'text',
      access: { read: joinLinkRead },
      admin: {
        description:
          'Nalepite ga ovde, ili ga pravi Google Calendar kada je ključ za Workspace podešen. Vidi ga samo prijavljen polaznik, i to tek trideset minuta pre početka.',
      },
    },
    {
      name: 'meetEventId',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Događaj u kalendaru, kada je link napravljen preko API-ja.',
      },
    },
    {
      name: 'recordingLesson',
      type: 'relationship',
      relationTo: 'lessons',
      admin: { description: 'Lekcija u koju je snimak naknadno dodat.' },
    },
    {
      name: 'attendance',
      type: 'array',
      labels: { singular: 'Attendee', plural: 'Attendance' },
      access: { read: staffFieldOnly },
      admin: {
        description:
          'Ko je prisustvovao. Štiklirajte polje ili dugmetom iznad uvezite spisak imejl adresa.',
      },
      fields: [
        { name: 'user', type: 'relationship', relationTo: 'users', required: true },
        { name: 'present', type: 'checkbox', defaultValue: true },
        { name: 'note', type: 'text' },
      ],
    },
  ],
};
