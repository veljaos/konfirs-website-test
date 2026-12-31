import type { CollectionConfig } from 'payload';
import { DEMANDS } from '@/lib/legal/complaints/state';
import { adminOnly, editorOrAdmin } from '../access';
import { dayOnlyField } from '../fields/day';
import { complaintAnswered, complaintDated, complaintNumbered } from '../hooks/complaint';

const LAW = 'Zakon o zaštiti potrošača (SG RS 35/2026), član 63.';
const moment = { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy. HH:mm' } as const;

/** The record of complaints, with what the law wants in it and nothing else. */
export const Complaints: CollectionConfig = {
  slug: 'complaints',
  labels: { singular: 'Reklamacija', plural: 'Reklamacije' },
  admin: {
    group: 'Prodaja',
    useAsTitle: 'number',
    defaultColumns: ['number', 'name', 'what', 'state', 'answerBy', 'solveBy'],
    description: `Evidencija reklamacija. Odgovor ide u roku od 8 dana, rešenje u roku od 15 dana od prijema. Čuva se najmanje dve godine, pa se briše sama. ${LAW}`,
  },
  access: {
    read: editorOrAdmin,
    create: adminOnly,
    update: adminOnly,
    // The law keeps the record for two years; the job takes it away after.
    delete: () => false,
  },
  hooks: {
    beforeValidate: [complaintNumbered],
    beforeChange: [complaintDated],
    afterChange: [complaintAnswered],
  },
  fields: [
    {
      name: 'number',
      label: 'Broj',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'state',
      label: 'Stanje',
      type: 'select',
      defaultValue: 'received',
      index: true,
      options: [
        { label: 'Primljena, čeka odgovor', value: 'received' },
        { label: 'Odgovoreno, čeka rešenje', value: 'answered' },
        { label: 'Odbijena', value: 'refused' },
        { label: 'Rešena', value: 'closed' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    dayOnlyField({
      name: 'answerBy',
      label: 'Odgovoriti najkasnije',
      admin: { readOnly: true, position: 'sidebar' },
    }),
    dayOnlyField({
      name: 'solveBy',
      label: 'Rešiti najkasnije',
      admin: { readOnly: true, position: 'sidebar' },
    }),
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Ime i prezime', type: 'text', required: true },
        { name: 'email', label: 'Imejl', type: 'email', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'receivedAt',
          label: 'Kada je primljena',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: {
            width: '50%',
            date: moment,
            description:
              'Reklamaciju koja stigne imejlom, poštom ili usmeno upišite ovde sami, sa danom prijema.',
          },
        },
        {
          name: 'how',
          label: 'Kako je stigla',
          type: 'select',
          defaultValue: 'email',
          options: [
            { label: 'Sa sajta', value: 'site' },
            { label: 'Imejlom', value: 'email' },
            { label: 'Poštom', value: 'post' },
            { label: 'Usmeno', value: 'spoken' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'orderNumber', label: 'Broj predračuna koji je kupac naveo', type: 'text' },
        { name: 'order', label: 'Porudžbina', type: 'relationship', relationTo: 'orders' },
      ],
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: { hidden: true },
    },
    { name: 'what', label: 'Na koju se uslugu odnosi', type: 'text', required: true },
    { name: 'description', label: 'Opis nedostatka', type: 'textarea', required: true },
    {
      name: 'demand',
      label: 'Šta kupac traži',
      type: 'select',
      required: true,
      options: Object.entries(DEMANDS).map(([value, label]) => ({ value, label })),
    },
    {
      name: 'confirmedAt',
      label: 'Potvrda prijema poslata',
      type: 'date',
      admin: {
        date: moment,
        description:
          'Za reklamaciju sa sajta upisuje se sama. Za ostale pošaljite kupcu broj reklamacije i upišite kada.',
      },
    },
    {
      type: 'collapsible',
      label: 'Odgovor',
      fields: [
        {
          name: 'decision',
          label: 'Odluka',
          type: 'select',
          options: [
            { label: 'Prihvata se', value: 'accepted' },
            { label: 'Prihvata se delimično', value: 'partly' },
            { label: 'Odbija se', value: 'refused' },
          ],
        },
        {
          name: 'answer',
          label: 'Odgovor sa obrazloženjem',
          type: 'textarea',
          admin: {
            description:
              'Odluka, razlozi i izjašnjenje o zahtevu kupca. Tekst ide kupcu od reči do reči.',
          },
        },
        {
          name: 'proposal',
          label: 'Predlog kako se rešava',
          type: 'textarea',
          admin: { condition: (data) => data?.decision !== 'refused' },
        },
        dayOnlyField({
          name: 'promisedBy',
          label: 'Do kada se rešava',
          admin: { condition: (data) => data?.decision !== 'refused' },
        }),
        {
          name: 'sendAnswer',
          label: 'Pošaljite odgovor kupcu',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Kada sačuvate, odgovor ide imejlom i upisuje se dan. Poruka kaže da kupac ima tri dana da se izjasni i da se ćutanje računa kao neslaganje. Kod odbijanja upućuje i na vansudsko rešavanje.',
          },
        },
        {
          name: 'answeredAt',
          label: 'Odgovor poslat',
          type: 'date',
          admin: {
            date: moment,
            description: 'Upisuje se samo. Ako ste odgovorili poštom, upišite dan dostave.',
          },
        },
        { name: 'answerWaits', type: 'checkbox', admin: { hidden: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Izjašnjenje kupca i rešenje',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'reply',
              label: 'Kupac je odgovorio',
              type: 'select',
              options: [
                { label: 'Slaže se', value: 'agrees' },
                { label: 'Ne slaže se', value: 'disagrees' },
              ],
              admin: { width: '50%' },
            },
            dayOnlyField({ name: 'repliedAt', label: 'Dana', admin: { width: '50%' } }),
          ],
        },
        {
          type: 'row',
          fields: [
            dayOnlyField({
              name: 'extendedTo',
              label: 'Rok produžen do',
              admin: { width: '50%', description: 'Samo jednom i samo uz saglasnost kupca.' },
            }),
            dayOnlyField({
              name: 'extensionAgreedAt',
              label: 'Kupac se saglasio dana',
              admin: { width: '50%' },
            }),
          ],
        },
        { name: 'solution', label: 'Kako je rešena', type: 'textarea' },
        dayOnlyField({ name: 'solvedAt', label: 'Rešena dana' }),
        { name: 'note', label: 'Beleška', type: 'textarea' },
      ],
    },
  ],
};
