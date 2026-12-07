import type { CollectionConfig } from 'payload';
import { SITE_KEYS, SITES } from '@/lib/site';
import { adminOnly, anyone, noOne, ownedByUser } from '../access';

export const USER_EVENT_KINDS = [
  'page_view',
  'calculator_used',
  'document_downloaded',
  'kb_opened',
  'form_submitted',
  'cta_clicked',
  'search',
  'login',
  '2fa_enrolled',
  '2fa_failed',
  'recovery_used',
  'password_changed',
] as const;

/**
 * The second analytics layer: what a signed-in person who consented did, and
 * when. An anonymous visitor is never stored as a person. Only events that
 * are safe in aggregate may carry a null user, and then only a hashed session
 * id for the visit, which the retention job deletes after thirty days.
 *
 * Withdrawing consent in the account stops collection and deletes the
 * history; see payload/jobs/retention.
 */
export const UserEvents: CollectionConfig = {
  slug: 'userEvents',
  labels: { singular: 'Event', plural: 'Events' },
  admin: {
    group: 'Reports',
    useAsTitle: 'kind',
    defaultColumns: ['kind', 'user', 'site', 'path', 'at'],
    description: 'Read-only. Written by the server, never by hand.',
  },
  access: { create: anyone, read: ownedByUser('user'), update: noOne, delete: adminOnly },
  timestamps: false,
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      index: true,
      options: USER_EVENT_KINDS.map((kind) => ({ label: kind, value: kind })),
    },
    { name: 'user', type: 'relationship', relationTo: 'users', index: true },
    {
      name: 'sessionId',
      type: 'text',
      index: true,
      admin: { description: 'A hash of the visit, not of the person. Deleted after thirty days.' },
    },
    {
      name: 'site',
      type: 'select',
      required: true,
      index: true,
      options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
    },
    { name: 'path', type: 'text', index: true },
    { name: 'meta', type: 'json' },
    {
      name: 'at',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
    },
  ],
};
