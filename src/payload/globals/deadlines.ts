import type { GlobalConfig } from 'payload';
import { indexDeadlines } from '../hooks/search-index';
import { logGlobalChanges } from '../hooks/settings-log';
import { anyone, editorOrAdmin } from '../access';
import { dayOnlyField } from '../fields/day';

/**
 * The deadline calendar, as data. The page renders it month by month and the
 * iCal feed serves it per profile, so a paušalac does not get a VAT return in
 * their calendar.
 */
export const Deadlines: GlobalConfig = {
  slug: 'deadlines',
  hooks: { afterChange: [logGlobalChanges('deadlines'), indexDeadlines] },
  label: 'Kalendar rokova',
  admin: { group: 'Podešavanja' },
  access: { read: anyone, update: editorOrAdmin },
  fields: [
    {
      name: 'items',
      type: 'array',
      admin: {
        components: {
          RowLabel: '@/payload/components/row-label#DeadlineRow',
          Description: '@/payload/components/row-filter#RowFilter',
        },
      },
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
          label: 'Kome se podnosi',
          localized: true,
          admin: { description: 'Na primer „Poreska uprava” ili „APR”.' },
        },
        {
          name: 'formName',
          type: 'text',
          admin: { description: 'Obrazac, ako ga ima. „PPP-PD”.' },
        },
        { name: 'link', type: 'text' },
        {
          name: 'source',
          type: 'text',
          label: 'Propis i član',
          admin: {
            description: 'Odakle je rok. Vidi se samo ovde, da biste znali šta da proverite.',
          },
        },
        {
          name: 'unread',
          label: 'Rok još nije pročitan',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Dok je uključeno, rok nije u kalendaru na sajtu, ni u kalendaru koji posetilac doda sebi.',
          },
        },
        {
          type: 'row',
          fields: [
            dayOnlyField({
              name: 'validFrom',
              label: 'Važi od',
              admin: {
                width: '50%',
                description:
                  'Dan od kog rok važi. Prazno znači da je važio oduvek. Kada se rok promeni, ovaj se zatvori i upiše se nov red.',
              },
            }),
            dayOnlyField({
              name: 'validUntil',
              label: 'Važi do',
              admin: {
                width: '50%',
                description:
                  'Poslednji dan kada rok važi. Prazno znači da i dalje važi. Kalendar za neku godinu crta rokove koji su u njoj važili.',
              },
            }),
          ],
        },
      ],
    },
  ],
};
