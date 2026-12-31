import { acceptedTextsField } from '../fields/accepted-texts';
import type { CollectionConfig } from 'payload';
import { adminOnly, ownedByUser } from '../access';
import { courseOrderPaid } from '../hooks/course-order-paid';
import { dayOnlyField } from '../fields/day';
import { subscriptionPaid } from '../hooks/subscription-paid';

/**
 * An order carries the pro forma invoice.
 *
 * Its number is the one the predračun itself carries, `KA-P-2027-000001`,
 * allocated from the gapless series when the order is made and written here
 * by the same call that draws the PDF. It used to have a number of its own,
 * `PF-2027-0001`, while the PDF carried a second one taken the first time
 * somebody opened it: one predračun, two numbers and two references.
 *
 * An individual buyer needs a fiscal receipt. The fields that record it are
 * here and the admin shows a reminder; wiring the fiscal service itself is
 * out of scope for v1 and nothing here blocks adding it.
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Porudžbina', plural: 'Porudžbine' },
  admin: {
    group: 'Prodaja',
    useAsTitle: 'proformaNumber',
    defaultColumns: ['proformaNumber', 'user', 'amount', 'status', 'createdAt'],
  },
  access: { read: ownedByUser('user'), create: adminOnly, update: adminOnly, delete: adminOnly },
  hooks: { afterChange: [courseOrderPaid, subscriptionPaid] },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    {
      // An order is either a subscription or a training. The two share the
      // pro forma, the reference and the IPS code; they differ only in what
      // is being bought, so they are one collection with a kind rather than
      // two collections with the same twelve fields.
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'subscription',
      index: true,
      options: [
        { label: 'Pretplata', value: 'subscription' },
        { label: 'Obuka (Akademija)', value: 'course' },
        { label: 'Više zajedno', value: 'bundle' },
      ],
    },
    {
      name: 'plan',
      type: 'relationship',
      relationTo: 'plans',
      admin: { condition: (data) => (data?.kind ?? 'subscription') === 'subscription' },
    },
    {
      name: 'course',
      type: 'relationship',
      relationTo: 'courses',
      index: true,
      admin: { condition: (data) => data?.kind === 'course' },
    },
    {
      name: 'bundle',
      type: 'relationship',
      relationTo: 'bundles',
      label: 'Šta je kupljeno zajedno',
      admin: { condition: (data) => data?.kind === 'bundle' },
    },
    {
      name: 'courses',
      type: 'relationship',
      relationTo: 'courses',
      hasMany: true,
      label: 'Obuke u kupljenom',
      admin: {
        readOnly: true,
        condition: (data) => data?.kind === 'bundle',
        description: 'Zapisano na dan porudžbine: za svaku se otvaraju mesta kada uplata legne.',
      },
    },
    {
      name: 'seats',
      type: 'number',
      min: 1,
      defaultValue: 1,
      admin: {
        condition: (data) => data?.kind !== 'subscription',
        description:
          'Koliko je mesta kupljeno. Za svako se pravi po jedan red kada se porudžbina označi kao plaćena.',
      },
    },
    {
      name: 'seatsCreated',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        readOnly: true,
        condition: (data) => data?.kind !== 'subscription',
        description:
          'Uključuje se kada mesta postoje, da dvostruko označavanje plaćanja ne bi napravilo dupla mesta.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'amount',
          type: 'number',
          required: true,
          admin: {
            width: '50%',
            description:
              'Koliko kupac duguje, sa PDV-om: isti iznos koji piše na predračunu i koji se traži od uplate. Iznos bez PDV-a se računa iz ovoga, i stoji na fakturi.',
          },
        },
        {
          name: 'currency',
          type: 'text',
          required: true,
          defaultValue: 'RSD',
          admin: { width: '50%', readOnly: true },
        },
      ],
    },
    {
      // What was bought, as it was that day. The catalogue moves on; this
      // does not, and the invoices are written from here.
      name: 'line',
      type: 'group',
      label: 'Kako je kupljeno',
      admin: {
        description:
          'Zapisano na dan porudžbine. Kasnija promena cene, naziva ili broja mesta ovo ne menja.',
      },
      fields: [
        { name: 'title', type: 'text', label: 'Šta', admin: { readOnly: true } },
        {
          type: 'row',
          fields: [
            {
              name: 'unitNet',
              type: 'number',
              label: 'Cena jednog, bez PDV-a',
              admin: { readOnly: true, width: '33%' },
            },
            {
              name: 'period',
              type: 'select',
              label: 'Plaća se',
              options: [
                { label: 'Jednokratno', value: 'once' },
                { label: 'Mesečno', value: 'month' },
                { label: 'Godišnje', value: 'year' },
              ],
              admin: { readOnly: true, width: '33%' },
            },
            {
              name: 'places',
              type: 'number',
              label: 'Broj osoba u pretplati',
              admin: { readOnly: true, width: '34%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'clientPrice',
              type: 'checkbox',
              label: 'Po ceni za klijente',
              defaultValue: false,
              admin: { readOnly: true, width: '50%' },
            },
            {
              name: 'trialPrice',
              type: 'checkbox',
              label: 'Po probnoj ceni',
              defaultValue: false,
              admin: { readOnly: true, width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'issued',
      index: true,
      options: [
        { label: 'Izdato', value: 'issued' },
        { label: 'Plaćeno', value: 'paid' },
        { label: 'Otkazano', value: 'cancelled' },
      ],
    },
    {
      name: 'proformaNumber',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        description:
          'KA-P-{godina}-{000001}. Dodeljuje ga sistem kada se porudžbina napravi, iz niza predračuna bez rupa. Ne kuca se.',
      },
    },
    { name: 'proformaPdf', type: 'upload', relationTo: 'documents', admin: { readOnly: true } },
    {
      name: 'ipsQr',
      type: 'text',
      admin: { readOnly: true, description: 'NBS IPS QR zapis, kao tekst.' },
    },
    {
      name: 'validUntil',
      type: 'date',
      admin: { description: 'Podrazumevano osam dana od izdavanja.' },
    },
    { name: 'paidAt', type: 'date' },
    { name: 'paymentReference', type: 'text' },
    {
      name: 'legacyNumber',
      type: 'text',
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description:
          'Stari broj porudžbine, PF-{godina}-{0001}, iz vremena kada je porudžbina imala svoj broj odvojen od predračuna. Stoji samo da bi stara veza i dalje radila.',
      },
    },
    {
      // The final invoice goes through SEF from Konfirs's own accounting.
      // The site does not issue it; it records which one covered this order.
      name: 'invoiceNumber',
      type: 'text',
      admin: { description: 'Broj fakture izdate kroz SEF za ovu porudžbinu.' },
    },
    {
      type: 'collapsible',
      label: 'Plaćanje karticom',
      admin: {
        initCollapsed: true,
        description:
          'Popunjava ga davalac usluge plaćanja. Prazno je na porudžbini plaćenoj prenosom, a to je svaka porudžbina dok davalac nije podešen.',
      },
      fields: [
        {
          name: 'method',
          type: 'select',
          defaultValue: 'transfer',
          options: [
            { label: 'Prenos sa računa (IPS QR)', value: 'transfer' },
            { label: 'Kartica', value: 'card' },
          ],
        },
        { name: 'provider', type: 'text', admin: { readOnly: true } },
        {
          name: 'providerRef',
          type: 'text',
          index: true,
          admin: { readOnly: true, description: 'Oznaka koju davalac usluge daje ovom plaćanju.' },
        },
        {
          name: 'paymentStatus',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'Nije počelo', value: 'none' },
            { label: 'Čeka vlasnika kartice', value: 'pending' },
            { label: 'Odobreno', value: 'authorised' },
            { label: 'Naplaćeno', value: 'captured' },
            { label: 'Odbijeno', value: 'refused' },
            { label: 'Otkazao vlasnik kartice', value: 'cancelled' },
            { label: 'Novac vraćen', value: 'refunded' },
          ],
          admin: { readOnly: true },
        },
        { name: 'refundedAt', type: 'date', admin: { readOnly: true } },
        { name: 'refundedAmount', type: 'number', admin: { readOnly: true } },
        {
          name: 'providerEvents',
          type: 'json',
          admin: {
            readOnly: true,
            description:
              'Svaki povratni poziv, sačuvan da bi ponovljeni mogao da se prepozna i preskoči.',
          },
        },
        {
          name: 'refundAction',
          type: 'ui',
          admin: {
            components: { Field: '@/payload/components/order-actions#OrderActions' },
          },
        },
      ],
    },
    acceptedTextsField(),
    {
      // Written when the order is placed and never changed by a setting
      // afterwards: it is the proof of what this buyer was told and agreed to.
      name: 'right',
      type: 'group',
      label: 'Pravo na odustanak',
      admin: {
        description:
          'Samo za fizičko lice. Šta je kupac pročitao i označio, od reči do reči i sa vremenom.',
        condition: (data) => (data?.right as { applies?: boolean } | undefined)?.applies === true,
      },
      fields: [
        {
          name: 'applies',
          label: 'Kupac ima pravo na odustanak',
          type: 'checkbox',
          defaultValue: false,
          admin: { readOnly: true },
        },
        {
          name: 'consent',
          label: 'Tražio je da počne odmah',
          type: 'checkbox',
          defaultValue: false,
          admin: { readOnly: true },
        },
        {
          name: 'consentText',
          label: 'Rečenica koju je označio',
          type: 'textarea',
          admin: { readOnly: true },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'consentAt',
              label: 'Označena',
              type: 'date',
              admin: {
                readOnly: true,
                width: '33%',
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy. HH:mm:ss' },
              },
            },
            {
              name: 'toldAt',
              label: 'Obaveštenje pročitano',
              type: 'date',
              admin: {
                readOnly: true,
                width: '33%',
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy. HH:mm:ss' },
              },
            },
            {
              name: 'contractSentAt',
              label: 'Ugovor predat pošti',
              type: 'date',
              admin: {
                readOnly: true,
                width: '34%',
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy. HH:mm:ss' },
              },
            },
          ],
        },
        {
          name: 'noticeText',
          label: 'Obaveštenje, kako ga je video',
          type: 'textarea',
          admin: { readOnly: true },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'days',
              label: 'Rok, u danima',
              type: 'number',
              admin: { readOnly: true, width: '33%' },
            },
            {
              name: 'months',
              label: 'Produženje, u mesecima',
              type: 'number',
              admin: { readOnly: true, width: '33%' },
            },
            dayOnlyField({
              name: 'opensOn',
              label: 'Pristup se otvara',
              admin: { readOnly: true, width: '34%' },
            }),
          ],
        },
        {
          name: 'contractProblem',
          label: 'Zašto ugovor nije otišao',
          type: 'text',
          admin: {
            readOnly: true,
            description:
              'Prazno je kada je otišao. Sajt pokušava ponovo sam, na svakih pet minuta.',
          },
        },
        {
          name: 'contractFile',
          label: 'Ugovor',
          type: 'relationship',
          relationTo: 'certificateFiles',
          admin: { readOnly: true },
        },
        { name: 'parts', label: 'Delovi kupovine', type: 'json', admin: { hidden: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Fiskalni račun',
      admin: {
        description: 'Fizičkom licu je po zakonu potreban. Ova verzija ga beleži, ne izdaje.',
      },
      fields: [
        { name: 'requiresFiscalReceipt', type: 'checkbox', defaultValue: false },
        { name: 'fiscalReceiptRef', type: 'text' },
        {
          name: 'fiscalReceiptFile',
          type: 'upload',
          relationTo: 'privateUploads',
          admin: { description: 'Prikačite račun ovde i šalje se kupcu na imejl adresu.' },
        },
        { name: 'fiscalReceiptSentAt', type: 'date', admin: { readOnly: true } },
      ],
    },
    {
      name: 'buyer',
      type: 'group',
      label: 'Kupac, kako se štampa na predračunu',
      fields: [
        { name: 'name', type: 'text' },
        { name: 'address', type: 'text' },
        { name: 'city', type: 'text' },
        { name: 'pib', type: 'text' },
        { name: 'mb', type: 'text', label: 'Matični broj' },
      ],
    },
  ],
};
