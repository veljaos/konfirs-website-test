import type { CollectionConfig } from 'payload';
import { CERTIFICATE_STATUSES } from '@/lib/academy/model';
import { DOCUMENT_LANGUAGES } from '@/lib/academy/documents/worker';
import { adminOnly, anyone, editorOrAdmin, ownedByUser } from '../../access';
import { dayOnlyField } from '../../fields/day';
import { notifyAnswer } from '../../hooks/lesson-answer';

/**
 * A Potvrda or a Sertifikat that was earned.
 *
 * The row is the record; the PDF is a file it points at. Both the unsigned
 * and the signed file are kept, because the signing check compares what came
 * back with what went out, and because a reissue has to be able to say which
 * file the old number pointed at.
 *
 * `sha256` is the hash of the file a learner holds. It is what the
 * verification page compares an uploaded PDF against, and it is the only
 * thing on this row that an employer ever gets to see.
 */
export const Certificates: CollectionConfig = {
  slug: 'certificates',
  labels: { singular: 'Dokument', plural: 'Dokumenti o završetku' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'number',
    defaultColumns: ['number', 'kind', 'holderName', 'course', 'status', 'issuedAt'],
    description: 'Potvrde and Sertifikati. The queue "Za potpis" is the rows with status queued.',
  },
  access: {
    // A learner reads their own. The verification page reads by number
    // through server code, which overrides access and sends back four fields.
    read: ownedByUser('user'),
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'number',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        description:
          'KA-C86A-K842-06FX-4VTR. Taken from the document’s own data with the server’s key, so it cannot be guessed or counted.',
      },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'potvrda',
      options: [
        { label: 'Potvrda', value: 'potvrda' },
        { label: 'Sertifikat', value: 'sertifikat' },
      ],
    },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, index: true },
    { name: 'enrolment', type: 'relationship', relationTo: 'enrolments', index: true },
    {
      name: 'holderName',
      type: 'text',
      required: true,
      admin: {
        description:
          'The name as it is printed. Corrected by reissuing, never by editing a printed file.',
      },
    },
    {
      name: 'courseTitle',
      type: 'text',
      admin: { description: 'The training’s name on the day it was issued.' },
    },
    { name: 'hours', type: 'number', min: 0 },
    {
      name: 'topics',
      type: 'array',
      fields: [{ name: 'text', type: 'text', required: true }],
      admin: { description: 'Printed on a Sertifikat.' },
    },
    dayOnlyField({
      name: 'issuedOn',
      required: true,
      admin: { description: 'The date printed on it.' },
    }),
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'queued',
      index: true,
      options: CERTIFICATE_STATUSES.map((value) => ({
        label:
          value === 'queued'
            ? 'Waiting for the signature'
            : value === 'issued'
              ? 'Issued'
              : value === 'revoked'
                ? 'Revoked'
                : value === 'replaced'
                  ? 'Replaced by a newer one'
                  : 'Rendering failed',
        value,
      })),
    },
    {
      name: 'needsSignature',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'A Potvrda always does. A Sertifikat only when its training asks for it.',
      },
    },
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'sr-Latn',
      options: DOCUMENT_LANGUAGES.map((value) => ({ label: value, value })),
      admin: {
        description:
          'The language the learner chose. It is the one that is e-mailed; the others are on the verification page.',
      },
    },
    {
      name: 'versions',
      type: 'array',
      labels: { singular: 'Language', plural: 'Languages' },
      admin: {
        readOnly: true,
        description:
          'One number, one record, and a PDF per language. Each has its own fingerprint, because each is its own file.',
      },
      fields: [
        {
          name: 'lang',
          type: 'select',
          required: true,
          options: DOCUMENT_LANGUAGES.map((value) => ({ label: value, value })),
        },
        {
          name: 'fingerprint',
          type: 'text',
          index: true,
          admin: { description: 'SHA-256 over the canonical JSON of what this version prints.' },
        },
        { name: 'canonicalJson', type: 'textarea' },
        { name: 'unsignedFile', type: 'relationship', relationTo: 'certificateFiles' },
        { name: 'file', type: 'relationship', relationTo: 'certificateFiles' },
        {
          name: 'fileSha256',
          type: 'text',
          index: true,
          admin: { description: 'The hash of the file a learner holds.' },
        },
        { name: 'signed', type: 'checkbox', defaultValue: false },
        { name: 'signedAt', type: 'date' },
        { name: 'signerSerial', type: 'text' },
        { name: 'signatureSummary', type: 'text' },
      ],
    },
    { name: 'issuedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'badge',
      type: 'group',
      label: 'Open Badge',
      admin: {
        readOnly: true,
        description:
          'A Sertifikat is also a verifiable credential, so an employer’s own software can check it without asking us. The place in the revocation list is given once and never reused.',
      },
      fields: [
        { name: 'statusIndex', type: 'number', index: true },
        { name: 'salt', type: 'text' },
        { name: 'credential', type: 'textarea' },
        { name: 'signed', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'revocation',
      type: 'group',
      fields: [
        { name: 'at', type: 'date' },
        { name: 'reason', type: 'textarea' },
        { name: 'by', type: 'relationship', relationTo: 'users' },
      ],
    },
    {
      name: 'replaces',
      type: 'relationship',
      relationTo: 'certificates',
      admin: { description: 'The number this one supersedes, after a name correction.' },
    },
    { name: 'renderError', type: 'textarea', admin: { readOnly: true } },
    {
      name: 'actions',
      type: 'ui',
      admin: {
        components: { Field: '@/payload/components/certificate-actions#CertificateActions' },
      },
    },
  ],
};

export const LessonQuestions: CollectionConfig = {
  slug: 'lessonQuestions',
  labels: { singular: 'Pitanje uz lekciju', plural: 'Pitanja uz lekcije' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'question',
    defaultColumns: ['question', 'lesson', 'user', 'answeredAt', 'published'],
    description: 'Questions from learners. Answering one e-mails the learner.',
  },
  access: { read: ownedByUser('user'), create: anyone, update: editorOrAdmin, delete: adminOnly },
  hooks: { afterChange: [notifyAnswer] },
  fields: [
    { name: 'lesson', type: 'relationship', relationTo: 'lessons', required: true, index: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'question', type: 'textarea', required: true },
    { name: 'askedAt', type: 'date', admin: { readOnly: true } },
    { name: 'answer', type: 'textarea' },
    { name: 'answeredAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'On, the question and the answer are shown under the lesson to every learner.',
      },
    },
    { name: 'notified', type: 'checkbox', defaultValue: false, admin: { readOnly: true } },
  ],
};
