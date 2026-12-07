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
  admin: {
    group: 'Commerce',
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
        { label: 'Draft', value: 'draft' },
        { label: 'Sending', value: 'sending' },
        { label: 'Sent', value: 'sent' },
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
          'The highest account id this went to. A send that stops half way carries on from here rather than writing to everybody twice.',
      },
    },
  ],
};
