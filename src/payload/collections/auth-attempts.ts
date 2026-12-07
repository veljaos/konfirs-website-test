import type { CollectionConfig } from 'payload';
import { AUTH_ACTIONS } from '@/lib/auth/rate-limit';
import { adminOnly, anyone, noOne } from '../access';

/**
 * Failed attempts at a password, a code or a recovery code, so that the
 * limits in lib/auth/rate-limit have something to count.
 *
 * No address and no e-mail is stored. `key` is a hash of the application
 * secret, the action and the thing being counted, so a row says "somebody
 * failed at this, six times" and nothing else — it cannot be read back into
 * an address or an account. Rate limiting does not need to know who; it
 * needs to know how many.
 *
 * Only failures are written. Somebody who signs in correctly leaves nothing
 * behind here, and a success clears what came before it.
 */
export const AuthAttempts: CollectionConfig = {
  slug: 'authAttempts',
  labels: { singular: 'Auth attempt', plural: 'Auth attempts' },
  admin: {
    group: 'Reports',
    useAsTitle: 'action',
    defaultColumns: ['action', 'key', 'at'],
    description: 'Failed sign-in attempts, counted. Written by the server, never by hand.',
    hidden: ({ user }) => !(user as { roles?: string[] } | null)?.roles?.includes('admin'),
  },
  access: { create: anyone, read: adminOnly, update: noOne, delete: adminOnly },
  timestamps: false,
  fields: [
    {
      name: 'action',
      type: 'select',
      required: true,
      index: true,
      options: AUTH_ACTIONS.map((action) => ({ label: action, value: action })),
    },
    {
      name: 'key',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'A hash. Not an address and not an e-mail.' },
    },
    { name: 'at', type: 'date', required: true, index: true },
  ],
};
