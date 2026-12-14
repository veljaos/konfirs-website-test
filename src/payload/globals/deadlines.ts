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
  label: 'Deadline calendar',
  admin: { group: 'Settings' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Deadline', plural: 'Deadlines' },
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
            { label: 'With employees', value: 'employer' },
            { label: 'VAT registered', value: 'vat' },
          ],
        },
        {
          name: 'recurrence',
          type: 'select',
          required: true,
          defaultValue: 'monthly',
          options: [
            { label: 'Every month', value: 'monthly' },
            { label: 'Every quarter', value: 'quarterly' },
            { label: 'Once a year', value: 'yearly' },
          ],
        },
        {
          name: 'dayOfMonth',
          type: 'number',
          required: true,
          min: 1,
          max: 31,
          admin: {
            description: 'A deadline that falls on a weekend moves to the next working day.',
          },
        },
        {
          name: 'month',
          type: 'number',
          min: 1,
          max: 12,
          admin: { description: 'Only for a yearly deadline.' },
        },
        {
          name: 'authority',
          type: 'text',
          localized: true,
          admin: { description: 'Who it is filed with. "Poreska uprava", "APR".' },
        },
        {
          name: 'formName',
          type: 'text',
          admin: { description: 'The form, if there is one. "PPP-PD".' },
        },
        { name: 'link', type: 'text' },
      ],
    },
  ],
};
