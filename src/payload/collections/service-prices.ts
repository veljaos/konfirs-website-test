import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';

/**
 * The price list of additional services.
 *
 * Not monthly bookkeeping: that is quoted after the questionnaire, per
 * company, and no table can say it. This is everything beside it, the work
 * that has a price because it is the same work every time: a registration,
 * a filing, a certificate, an hour of consulting.
 *
 * One row is one service. Two prices, because a client who already keeps
 * their books here pays less than somebody who walks in with one document.
 * An empty price reads "Na upit" rather than zero, and a service that is
 * not offered in a case is written "/" and reads "nije dostupno".
 *
 * The longer explanation is not in the row: it would make every row three
 * lines tall. It sits under the table and the row links down to it.
 */
export const ServicePrices: CollectionConfig = {
  slug: 'servicePrices',
  labels: { singular: 'Usluga u cenovniku', plural: 'Cenovnik usluga' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'name',
    defaultColumns: ['name', 'group', 'clientPrice', 'regularPrice', 'site', 'active'],
    description:
      'Dodatne usluge i njihove cene. Mesečno knjigovodstvo nije ovde: ono se nudi posle upitnika.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      label: 'Naziv usluge',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'group',
      label: 'Grupa',
      type: 'relationship',
      relationTo: 'servicePriceGroups',
      required: true,
      admin: { description: 'Red sa naslovom iznad ove usluge u tabeli.' },
    },
    {
      name: 'order',
      label: 'Redosled',
      type: 'number',
      defaultValue: 0,
      admin: { description: 'Manji broj ide gore, unutar svoje grupe.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'clientPrice',
          label: 'Cena za klijente',
          type: 'text',
          admin: {
            width: '50%',
            description: 'Samo cifre, na primer 6000. Prazno znači „Na upit”, a „/” da ne postoji.',
          },
        },
        {
          name: 'regularPrice',
          label: 'Redovna cena',
          type: 'text',
          admin: { width: '50%', description: 'Isto pravilo kao iznad.' },
        },
      ],
    },
    {
      name: 'unit',
      label: 'Jedinica mere ili napomena',
      type: 'text',
      localized: true,
      admin: { description: 'Na primer: mesečno, po fakturi, po uređaju, po prodajnom mestu.' },
    },
    {
      name: 'online',
      label: 'Može potpuno onlajn',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Štiklirano, red nosi oznaku „Onlajn”: ne traži dolazak ni potpis uživo.',
      },
    },
    {
      name: 'explanation',
      label: 'Duže objašnjenje',
      type: 'textarea',
      localized: true,
      admin: {
        description: 'Stoji ispod tabele, a red vodi do njega. Ostavite prazno ako naziv kaže sve.',
      },
    },
    {
      name: 'site',
      label: 'Sajt',
      type: 'select',
      required: true,
      defaultValue: 'www',
      options: [
        { label: 'konfirs.com', value: 'www' },
        { label: 'Konfirs Intelligence', value: 'intelligence' },
        { label: 'Konfirs Insights', value: 'insights' },
      ],
    },
    {
      name: 'active',
      label: 'U ponudi',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Isključeno: red se ne prikazuje, a ostaje zapisan.' },
    },
  ],
};

/**
 * A heading row in the table. Groups are their own collection so that a
 * group can be renamed in one place and reordered without touching a row.
 */
export const ServicePriceGroups: CollectionConfig = {
  slug: 'servicePriceGroups',
  labels: { singular: 'Grupa u cenovniku', plural: 'Grupe u cenovniku' },
  admin: {
    group: 'Sadržaj',
    useAsTitle: 'title',
    defaultColumns: ['title', 'order'],
    description: 'Naslovi redova u cenovniku, na primer „Redovne računovodstvene usluge”.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  defaultSort: 'order',
  fields: [
    { name: 'title', label: 'Naslov grupe', type: 'text', localized: true, required: true },
    {
      name: 'order',
      label: 'Redosled',
      type: 'number',
      defaultValue: 0,
      admin: { description: 'Manji broj ide gore.' },
    },
  ],
};
