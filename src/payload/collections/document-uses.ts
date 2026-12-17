import type { CollectionConfig } from 'payload';
import { adminOnly } from '../access';

/**
 * One row per document made, so the free limit can be counted.
 *
 * It holds no answers: the fields a visitor typed are used to draw the file
 * and are gone when the response ends, which is what the route's comment has
 * said since it was written. What is kept is that somebody made one, which
 * device and which address, and when.
 *
 * The address is kept as a hash rather than as itself. Counting needs only
 * to know whether two requests came from the same place, and a hash answers
 * that without the row being a list of who read what from where.
 *
 * Nobody reads these in the admin but an administrator, and nothing is
 * rendered from them.
 */
export const DocumentUses: CollectionConfig = {
  slug: 'documentUses',
  labels: { singular: 'Napravljen dokument', plural: 'Napravljeni dokumenti' },
  admin: {
    group: 'Podešavanja',
    useAsTitle: 'deviceKey',
    defaultColumns: ['document', 'user', 'deviceKey', 'createdAt'],
    description: 'Brojanje besplatnih dokumenata. Ne sadrži ništa što je posetilac upisao u formu.',
  },
  access: { read: adminOnly, create: () => false, update: () => false, delete: adminOnly },
  fields: [
    {
      name: 'deviceKey',
      label: 'Oznaka uređaja',
      type: 'text',
      index: true,
      admin: { description: 'Nasumična oznaka iz kolačića. Ne govori ko je posetilac.' },
    },
    {
      name: 'ipHash',
      label: 'Otisak adrese',
      type: 'text',
      index: true,
      admin: { description: 'Hash adrese sa koje je zahtev došao, ne i sama adresa.' },
    },
    { name: 'user', type: 'relationship', relationTo: 'users', index: true },
    { name: 'document', type: 'relationship', relationTo: 'documents' },
  ],
  timestamps: true,
};
