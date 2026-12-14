import type { CollectionConfig } from 'payload';
import { EVENT_KINDS } from '@/lib/events/kinds';
import { SITE_KEYS, SITES } from '@/lib/site';
import { adminOnly, anyone, noOne, ownedByUser } from '../access';

/** The list lives in lib/events/kinds so that code and database agree. */
export const USER_EVENT_KINDS = EVENT_KINDS;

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
  labels: { singular: 'Događaj', plural: 'Događaji' },
  admin: {
    group: 'Dnevnik',
    useAsTitle: 'kind',
    defaultColumns: ['kind', 'user', 'site', 'path', 'at'],
    description: 'Samo za čitanje. Upisuje server, nikada čovek.',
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
      admin: { description: 'Otisak posete, a ne osobe. Briše se posle trideset dana.' },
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
