import type { CollectionConfig } from 'payload';
import { UPLOAD_MIME_TYPES } from '@/lib/forms/kinds';
import { adminOnly, anyone } from '../access';
import { PRIVATE_DIR } from '../upload-dirs';

/**
 * Documents a visitor attaches: trial balances, balance sheets, ledgers,
 * contracts. They are stored outside the public media directory and are never
 * served without an admin session or the session of the person who sent them.
 *
 * Retention: deleted twelve months after the lead they belong to is closed.
 * The job that does it is in payload/jobs/retention.
 */
export const PrivateUploads: CollectionConfig = {
  slug: 'privateUploads',
  labels: { singular: 'Private upload', plural: 'Private uploads' },
  admin: {
    group: 'People',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'lead', 'scanStatus', 'createdAt'],
    description: 'Files sent with a questionnaire. Never public.',
  },
  access: {
    // Anyone may create one, because a visitor sends files before having an
    // account; reading is for the owner and for staff, through the download
    // route, never straight off the disk.
    create: anyone,
    read: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  upload: {
    staticDir: PRIVATE_DIR,
    mimeTypes: [...UPLOAD_MIME_TYPES],
    disableLocalStorage: false,
  },
  fields: [
    {
      name: 'lead',
      type: 'relationship',
      relationTo: 'leads',
      admin: { description: 'The questionnaire this document came with.' },
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: 'Set when the sender has an account, so they can see their own files.',
      },
    },
    {
      name: 'askedFor',
      type: 'select',
      options: [
        { label: 'Bruto bilans', value: 'bruto-bilans' },
        { label: 'Bilans stanja i uspeha', value: 'bilans' },
        { label: 'Poreske prijave', value: 'prijave' },
        { label: 'Ugovor sa knjigovođom', value: 'ugovor' },
        { label: 'Kartice', value: 'kartice' },
        { label: 'Something else', value: 'other' },
      ],
      admin: { description: 'Which of the asks this file answers.' },
    },
    {
      name: 'originalName',
      type: 'text',
      admin: {
        readOnly: true,
        description:
          'What the sender called the file. The name on disk is random, so that nothing a browser sends ever reaches a path.',
      },
    },
    {
      name: 'scanStatus',
      type: 'select',
      defaultValue: 'not-scanned',
      options: [
        { label: 'Not scanned', value: 'not-scanned' },
        { label: 'Clean', value: 'clean' },
        { label: 'Infected', value: 'infected' },
        { label: 'Scan failed', value: 'failed' },
      ],
      admin: {
        readOnly: true,
        description:
          'The scan hook is a no-op in v1; the field is here so adding one changes nothing else.',
      },
    },
    { name: 'deleteAfter', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
  ],
};
