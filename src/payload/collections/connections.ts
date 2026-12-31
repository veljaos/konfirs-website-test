import type { CollectionConfig } from 'payload';
import { noOne } from '../access';

/**
 * The keys and addresses of other people's services.
 *
 * Nobody reaches these rows by a request, an administrator included: they
 * are written on "Veze i ključevi" and read by the code that uses them, both
 * through `src/lib/connections/store.ts`. The sealed value is hidden on top
 * of that, so a query that overrides the access still does not carry it.
 */
export const Connections: CollectionConfig = {
  slug: 'connections',
  labels: { singular: 'Veza', plural: 'Veze' },
  admin: { hidden: true },
  access: {
    read: noOne,
    create: noOne,
    update: noOne,
    delete: noOne,
  },
  fields: [
    { name: 'name', label: 'Oznaka', type: 'text', required: true, unique: true, index: true },
    { name: 'value', label: 'Vrednost', type: 'text' },
    { name: 'sealed', label: 'Šifrovano', type: 'textarea', hidden: true },
    { name: 'lastFour', label: 'Poslednja četiri znaka', type: 'text' },
    { name: 'by', label: 'Ko', type: 'relationship', relationTo: 'users' },
    { name: 'byName', label: 'Upisao', type: 'text' },
    { name: 'enteredAt', label: 'Upisano', type: 'date' },
  ],
};
