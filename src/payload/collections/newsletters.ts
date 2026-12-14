import type { CollectionConfig } from 'payload';
import { SITE_KEYS, SITES } from '@/lib/site';
import { adminOnly, editorOrAdmin } from '../access';

/**
 * A newsletter is written here and sent by a job, in batches, through the
 * e-mail wrapper. Sending is deliberately dull: one message a month, one
 * click to leave, and the unsubscribe link needs no login.
 */
export const Newsletters: CollectionConfig = {
  slug: 'newsletters',
  labels: { singular: 'Poruka pretplatnicima', plural: 'Poruke pretplatnicima' },
  admin: {
    group: 'Prodaja',
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'site', 'status', 'sentAt'],
  },
  access: { read: editorOrAdmin, create: editorOrAdmin, update: editorOrAdmin, delete: adminOnly },
  fields: [
    {
      name: 'site',
      type: 'select',
      required: true,
      defaultValue: 'www',
      options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
    },
    { name: 'subject', type: 'text', localized: true, required: true },
    { name: 'preheader', type: 'text', localized: true },
    { name: 'body', type: 'richText', localized: true, required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Nacrt', value: 'draft' },
        { label: 'Šalje se', value: 'sending' },
        { label: 'Poslato', value: 'sent' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'sentAt', type: 'date', admin: { position: 'sidebar', readOnly: true } },
    {
      name: 'sentCount',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'cursor',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description:
          'Najveći id naloga do kog je poruka stigla. Slanje koje stane na pola nastavlja odavde, umesto da svima piše dvaput.',
      },
    },
  ],
};
