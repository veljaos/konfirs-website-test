import type { CollectionConfig } from 'payload';
import { UPLOAD_ASKS, UPLOAD_ASK_LABELS } from '@/lib/forms/asks';
import { UPLOAD_MIME_TYPES } from '@/lib/forms/kinds';
import { adminOnly, anyone } from '../access';
import { PRIVATE_DIR } from '../upload-dirs';

/**
 * Documents a visitor attaches: trial balances, balance sheets, ledgers,
 * contracts. They are stored outside the public media directory and are never
 * served without an admin session or the session of the person who sent them.
 *
 * Retention: they go with the inquiry they came with, and one that was never
 * sent goes after the same time (`src/lib/leads/retention.ts`).
 */
export const PrivateUploads: CollectionConfig = {
  slug: 'privateUploads',
  labels: { singular: 'Poverljiv fajl', plural: 'Poverljivi fajlovi' },
  admin: {
    group: 'Ljudi',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'lead', 'scanStatus', 'createdAt'],
    description: 'Fajlovi poslati uz upitnik. Nikada javni.',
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
      admin: { description: 'Upitnik uz koji je ovaj dokument stigao.' },
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: 'Upisuje se kada pošiljalac ima nalog, da bi video svoje fajlove.',
      },
    },
    {
      name: 'askedFor',
      type: 'select',
      // Built from the one list the forms and the upload route also use, so
      // an ask cannot exist in a form and be refused by the database.
      options: UPLOAD_ASKS.map((value) => ({ label: UPLOAD_ASK_LABELS[value], value })),
      admin: { description: 'Na koje traženje ovaj fajl odgovara.' },
    },
    {
      name: 'originalName',
      type: 'text',
      admin: {
        readOnly: true,
        description:
          'Kako je pošiljalac nazvao fajl. Naziv na disku je nasumičan, da ništa što pregledač pošalje nikada ne dospe u putanju.',
      },
    },
    {
      name: 'scanStatus',
      type: 'select',
      defaultValue: 'not-scanned',
      options: [
        { label: 'Nije provereno', value: 'not-scanned' },
        { label: 'Čisto', value: 'clean' },
        { label: 'Zaraženo', value: 'infected' },
        { label: 'Provera nije uspela', value: 'failed' },
      ],
      admin: {
        readOnly: true,
        description:
          'Provera fajla u ovoj verziji ne radi ništa; polje postoji da njeno uvođenje ne menja ništa drugo.',
      },
    },
    { name: 'deleteAfter', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
  ],
};
