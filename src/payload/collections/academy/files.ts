import type { CollectionConfig } from 'payload';
import { adminOnly, editorOrAdmin, noOne } from '../../access';
import { ACADEMY_DIR, CERTIFICATE_DIR, PROCTOR_DIR } from '../../upload-dirs';

/**
 * Files a lesson hands out, and the animations it plays.
 *
 * They are stored outside the public media directory, so the only way to one
 * is the route that asks whether the reader is enrolled. An animation is in
 * here too rather than in `media`, because a Lottie file is read by a script
 * on the page and a reader who is not enrolled should not get it either.
 */
export const AcademyFiles: CollectionConfig = {
  slug: 'academyFiles',
  labels: { singular: 'Akademija file', plural: 'Akademija files' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'title', 'createdAt'],
    description: 'Prilozi i animacije. Dobija ih samo prijavljen polaznik.',
  },
  access: {
    read: editorOrAdmin,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  upload: {
    staticDir: ACADEMY_DIR,
    mimeTypes: [
      'application/pdf',
      'application/json',
      'application/octet-stream',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/csv',
      'video/mp4',
      'video/webm',
      'image/svg+xml',
      'image/png',
      'image/jpeg',
    ],
  },
  fields: [
    { name: 'title', type: 'text', admin: { description: 'Šta je to, za Vaš spisak.' } },
    {
      name: 'course',
      type: 'relationship',
      relationTo: 'courses',
      admin: {
        description: 'Kojoj obuci pripada. Prazno znači da ga sme koristiti svaka lekcija.',
      },
    },
  ],
};

/**
 * A completion document as a file: the unsigned PDF, then the signed one.
 *
 * Both live here, both outside anything the web server serves. The signed
 * file is the one a learner downloads and the one the verification page
 * hashes, and it is reached through a route that checks the number rather
 * than through a path anybody could guess.
 */
export const CertificateFiles: CollectionConfig = {
  slug: 'certificateFiles',
  labels: { singular: 'Certificate file', plural: 'Certificate files' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'createdAt'],
    hidden: ({ user }) => !(user as { roles?: string[] } | null)?.roles?.includes('admin'),
  },
  access: { read: editorOrAdmin, create: noOne, update: noOne, delete: adminOnly },
  upload: { staticDir: CERTIFICATE_DIR, mimeTypes: ['application/pdf'] },
  fields: [
    {
      name: 'sha256',
      type: 'text',
      index: true,
      admin: { readOnly: true, description: 'Otisak baš ovih bajtova.' },
    },
  ],
};

/**
 * What a watched test recorded: low-rate camera frames and a screen capture.
 *
 * This is personal data. Nothing here is served to anybody but an admin,
 * every read is written to the log, and the retention job deletes a file once
 * the period in the Akademija settings has passed. The decision about the
 * attempt is kept; the pictures are not.
 */
export const ProctorRecordings: CollectionConfig = {
  slug: 'proctorRecordings',
  labels: { singular: 'Proctor recording', plural: 'Proctor recordings' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'attempt', 'stream', 'deleteAfter'],
    description: 'Kamera i ekran nadziranog testa. Briše ih posao koji pazi na rok čuvanja.',
  },
  access: { read: adminOnly, create: noOne, update: noOne, delete: adminOnly },
  upload: {
    staticDir: PROCTOR_DIR,
    mimeTypes: ['video/webm', 'image/jpeg', 'image/webp', 'application/octet-stream'],
  },
  fields: [
    {
      name: 'attempt',
      type: 'relationship',
      relationTo: 'testAttempts',
      required: true,
      index: true,
    },
    {
      name: 'stream',
      type: 'select',
      required: true,
      defaultValue: 'camera',
      options: [
        { label: 'Kamera', value: 'camera' },
        { label: 'Ekran', value: 'screen' },
        { label: 'Fotografija lica', value: 'face' },
      ],
    },
    {
      name: 'offsetSeconds',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Sekunde od početka pokušaja, da bi vremenska traka mogla da skoči ovde.',
      },
    },
    { name: 'deleteAfter', type: 'date', index: true, admin: { readOnly: true } },
    {
      name: 'encryption',
      type: 'group',
      admin: { readOnly: true, description: 'AES-256-GCM. Ključ nikada ne napušta server.' },
      fields: [
        { name: 'algorithm', type: 'text' },
        { name: 'iv', type: 'text' },
        { name: 'tag', type: 'text' },
      ],
    },
  ],
};
