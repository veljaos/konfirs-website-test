import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';
import { dayOnlyField } from '../fields/day';
import { logRowChanges } from '../hooks/settings-log';

/**
 * Neradni dani: the days nobody files on.
 *
 * A yearly figure, so it lives here and not in the code. The deadline
 * calendar moves a deadline that falls on one of these, or on a weekend, to
 * the next working day, and it says on the page which years it has been able
 * to check. Adding 2028 is eleven rows typed into the admin, by whoever has
 * the Službeni glasnik open, with no deployment.
 *
 * A day carried over by decision, because the holiday fell on a Sunday, is a
 * row of its own: that is how 4 May 2027 gets in. Where the law carries
 * nothing over there is no row, which is why 2 January 2027 is a Saturday and
 * the Monday after it is an ordinary working day.
 *
 * The code keeps the confirmed 2027 list as a safety net, for a database it
 * cannot reach. Everything else is read from here.
 */
export const Holidays: CollectionConfig = {
  slug: 'holidays',
  labels: { singular: 'Neradni dan', plural: 'Neradni dani' },
  defaultSort: 'date',
  admin: {
    group: 'Podešavanja',
    useAsTitle: 'name',
    defaultColumns: ['date', 'name'],
    description:
      'Državni i drugi praznici. Rok koji padne na ovaj dan pomera se na prvi radni dan.',
  },
  // A holiday moves a deadline, so a changed one is worth a line in the log.
  hooks: { afterChange: [logRowChanges('holidays')] },
  access: {
    read: anyone,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  fields: [
    dayOnlyField({
      name: 'date',
      required: true,
      unique: true,
      index: true,
      label: 'Datum',
      admin: { description: 'Jedan dan po redu. Prenet dan je svoj red.' },
    }),
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      label: 'Naziv',
      admin: {
        description:
          'Zakon o državnim i drugim praznicima u Republici Srbiji, uz odluku o prenosu kad je ima.',
      },
    },
  ],
};
