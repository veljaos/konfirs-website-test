import type { CollectionConfig } from 'payload';
import { CERTIFICATE_STATUSES } from '@/lib/academy/model';
import { adminOnly, anyone, editorOrAdmin, ownedByUser } from '../../access';
import { dayOnlyField } from '../../fields/day';
import { certificateNumber } from '../../hooks/certificate-number';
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
  hooks: { beforeChange: [certificateNumber] },
  fields: [
    {
      name: 'number',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, description: 'KA-2027-000123. Given when the row is made.' },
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
    { name: 'template', type: 'relationship', relationTo: 'certificateTemplates' },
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
      name: 'unsignedFile',
      type: 'relationship',
      relationTo: 'certificateFiles',
      admin: { readOnly: true, description: 'What went into the ZIP for signing.' },
    },
    {
      name: 'file',
      type: 'relationship',
      relationTo: 'certificateFiles',
      admin: { readOnly: true, description: 'What the learner downloads.' },
    },
    {
      name: 'sha256',
      type: 'text',
      index: true,
      admin: { readOnly: true, description: 'The hash of the issued file.' },
    },
    {
      name: 'contentSha256',
      type: 'text',
      index: true,
      admin: {
        readOnly: true,
        description:
          'The hash of the document itself, without the signature. It is the same before and after signing, which is how an uploaded file is matched to what we drew.',
      },
    },
    { name: 'issuedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'signature',
      type: 'group',
      label: 'Signature',
      admin: { readOnly: true },
      fields: [
        { name: 'signerSubject', type: 'text' },
        { name: 'signerSerial', type: 'text' },
        { name: 'signedAt', type: 'date' },
        { name: 'coversWholeDocument', type: 'checkbox' },
        { name: 'contentMatched', type: 'checkbox' },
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

/**
 * A template a Sertifikat is printed from.
 *
 * The Typst source is a text field rather than an upload because it is
 * edited, previewed and versioned like copy. Marks are uploads: a partner's
 * logo, a programme badge, a signature image. Adding a template is adding a
 * row, which is the whole point: no deploy to put out a new design.
 */
export const CertificateTemplates: CollectionConfig = {
  slug: 'certificateTemplates',
  labels: { singular: 'Šablon dokumenta', plural: 'Šabloni dokumenata' },
  admin: {
    group: 'Akademija',
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'updatedAt'],
    description: 'Typst templates. "Pregled sa primerom podataka" renders one with sample data.',
  },
  access: { read: editorOrAdmin, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'sertifikat',
      options: [
        { label: 'Potvrda', value: 'potvrda' },
        { label: 'Sertifikat', value: 'sertifikat' },
      ],
    },
    {
      name: 'builtIn',
      type: 'text',
      admin: {
        description:
          'The name of a template that ships with the application, such as potvrda or sertifikat. Set, the source below is ignored and the file on disk is used.',
      },
    },
    {
      name: 'accent',
      type: 'text',
      admin: {
        description:
          'An accent colour for this template, as #RRGGBB. Empty uses Konfirs green. A programme with its own colour needs a colour, not a second template.',
      },
    },
    {
      name: 'preview',
      type: 'ui',
      admin: {
        components: { Field: '@/payload/components/template-preview#TemplatePreview' },
      },
    },
    {
      name: 'source',
      type: 'code',
      admin: {
        language: 'typst',
        description:
          'The Typst document. Its values arrive in sys.inputs.data as JSON; the built-in templates in src/lib/academy/documents/templates show how they are read. Files uploaded as marks are written beside it.',
      },
    },
    {
      name: 'fields',
      type: 'array',
      labels: { singular: 'Field', plural: 'Fields it uses' },
      admin: {
        description: 'What the template expects. For your own notes and for the sample preview.',
      },
      fields: [
        { name: 'key', type: 'text', required: true },
        { name: 'note', type: 'text' },
      ],
    },
    {
      name: 'marks',
      type: 'array',
      labels: { singular: 'Mark', plural: 'Marks' },
      admin: {
        description:
          'Logos, seals, a signature image. Each is written next to the template as its key.',
      },
      fields: [
        { name: 'key', type: 'text', required: true },
        { name: 'file', type: 'upload', relationTo: 'media', required: true },
      ],
    },
  ],
};

/**
 * A question a learner asked under a lesson, and the answer.
 *
 * Questions go in writing, like everything else on this site. The answer is
 * written in the admin, goes back by e-mail, and once `published` is on it
 * appears under the lesson for everybody who comes after.
 */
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
