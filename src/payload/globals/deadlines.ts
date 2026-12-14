import type { GlobalConfig } from 'payload';
import { logGlobalChanges } from '../hooks/settings-log';
import { anyone, editorOrAdmin } from '../access';

/**
 * The deadline calendar, as data. The page renders it month by month and the
 * iCal feed serves it per profile, so a paušalac does not get a VAT return in
 * their calendar.
 */
export const Deadlines: GlobalConfig = {
  slug: 'deadlines',
  hooks: { afterChange: [logGlobalChanges('deadlines')] },
  label: 'Kalendar rokova',
  admin: { group: 'Podešavanja' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Rok', plural: 'Rokovi' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'description', type: 'textarea', localized: true },
        {
          name: 'profiles',
          type: 'select',
          hasMany: true,
          required: true,
          options: [
            { label: 'Paušalac', value: 'pausalac' },
            { label: 'Preduzetnik, knjige', value: 'preduzetnik-knjige' },
            { label: 'd.o.o.', value: 'doo' },
            { label: 'Sa zaposlenima', value: 'employer' },
            { label: 'U sistemu PDV-a', value: 'vat' },
          ],
        },
        {
          name: 'recurrence',
          type: 'select',
          required: true,
          defaultValue: 'monthly',
          options: [
            { label: 'Svakog meseca', value: 'monthly' },
            { label: 'Svakog tromesečja', value: 'quarterly' },
            { label: 'Jednom godišnje', value: 'yearly' },
          ],
        },
        {
          name: 'dayOfMonth',
          type: 'number',
          required: true,
          min: 1,
          max: 31,
          admin: {
            description: 'Rok koji padne u vikend pomera se na prvi radni dan.',
          },
        },
        {
          name: 'month',
          type: 'number',
          min: 1,
          max: 12,
          admin: { description: 'Samo za godišnji rok.' },
        },
        {
          name: 'authority',
          type: 'text',
          localized: true,
          admin: { description: 'Kome se podnosi. „Poreska uprava”, „APR”.' },
        },
        {
          name: 'formName',
          type: 'text',
          admin: { description: 'Obrazac, ako ga ima. „PPP-PD”.' },
        },
        { name: 'link', type: 'text' },
      ],
    },
  ],
};
