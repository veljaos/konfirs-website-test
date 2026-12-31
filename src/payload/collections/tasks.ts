import type { CollectionConfig } from 'payload';
import { nextTime, type Repeat } from '@/lib/todo/rules';
import { calendarDay, dayStart, today } from '@/lib/time/day';
import { adminOnly, editorOrAdmin } from '../access';
import { dayOnlyField } from '../fields/day';

const GROUP = 'Za uraditi';

/** A duty somebody wrote down themselves, once or again and again. */
export const Tasks: CollectionConfig = {
  slug: 'tasks',
  labels: { singular: 'Obaveza', plural: 'Obaveze' },
  admin: {
    group: GROUP,
    useAsTitle: 'title',
    defaultColumns: ['title', 'due', 'repeat', 'assignedTo', 'doneAt'],
    description:
      'Ono što sajt ne može da zna: dodajte obavezu sa datumom, i pojaviće se u „Za uraditi”. Ona koja se ponavlja sama prelazi na sledeći datum kada je završite.',
  },
  access: {
    read: editorOrAdmin,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: editorOrAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const row = data as Record<string, unknown>;
        const before = (originalDoc ?? {}) as Record<string, unknown>;
        const due = calendarDay((row.due ?? before.due) as string);
        const repeat = (row.repeat ?? before.repeat ?? 'once') as Repeat;
        // The day of the month it was given, kept through a short February.
        if (row.due && calendarDay(before.due as string) !== due) {
          row.dayOfMonth = Number(due.slice(8));
        }
        if (row.done === true) {
          const next = nextTime(
            due,
            repeat,
            Number(row.dayOfMonth ?? before.dayOfMonth ?? due.slice(8)),
            today(),
          );
          row.lastDoneAt = new Date().toISOString();
          if (next) row.due = dayStart(next).toISOString();
          else row.doneAt = row.lastDoneAt;
          row.done = false;
        }
        return row;
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Šta', type: 'text', required: true },
    { name: 'forWhom', label: 'Za koga', type: 'text' },
    {
      type: 'row',
      fields: [
        dayOnlyField({ name: 'due', label: 'Do kada', required: true, admin: { width: '50%' } }),
        {
          name: 'repeat',
          label: 'Ponavlja se',
          type: 'select',
          required: true,
          defaultValue: 'once',
          options: [
            { label: 'Samo jednom', value: 'once' },
            { label: 'Svakog meseca', value: 'month' },
            { label: 'Svake godine', value: 'year' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'note', label: 'Beleška', type: 'textarea' },
    {
      name: 'assignedTo',
      label: 'Ko to radi',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
    },
    {
      name: 'done',
      label: 'Završeno',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Označite i sačuvajte. Obaveza koja se ponavlja dobija sledeći datum.',
      },
    },
    {
      name: 'lastDoneAt',
      label: 'Poslednji put završeno',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'doneAt',
      label: 'Zatvoreno',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'dayOfMonth', label: 'Dan u mesecu', type: 'number', admin: { hidden: true } },
  ],
};

/** What people did with a row the site found: moved it, gave it away. */
export const TodoStates: CollectionConfig = {
  slug: 'todoStates',
  labels: { singular: 'Red u „Za uraditi”', plural: 'Redovi u „Za uraditi”' },
  admin: { hidden: true, group: GROUP, useAsTitle: 'key' },
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'key', type: 'text', label: 'Ključ', required: true, unique: true, index: true },
    dayOnlyField({ name: 'until', label: 'Odloženo do' }),
    { name: 'assignedTo', label: 'Ko to radi', type: 'relationship', relationTo: 'users' },
    { name: 'closed', label: 'Rešeno', type: 'checkbox', defaultValue: false },
    { name: 'mailed', label: 'Već poslato', type: 'json' },
  ],
};

/**
 * A message the mail service refused. The row closes when the next message
 * of the same kind reaches the same person.
 */
export const UndeliveredMail: CollectionConfig = {
  slug: 'undeliveredMail',
  labels: { singular: 'Imejl koji nije otišao', plural: 'Imejlovi koji nisu otišli' },
  admin: {
    group: GROUP,
    useAsTitle: 'about',
    defaultColumns: ['about', 'to', 'error', 'createdAt', 'resolvedAt'],
    description:
      'Kome sajt nije uspeo da pošalje poruku i zašto. Kada mu sledeća takva poruka stigne, red se zatvara sam. Briše se posle 90 dana.',
  },
  access: { read: adminOnly, create: () => false, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'about', label: 'O čemu', type: 'text', admin: { readOnly: true } },
    { name: 'to', label: 'Kome', type: 'text', index: true, admin: { readOnly: true } },
    { name: 'tag', label: 'Vrsta', type: 'text', admin: { readOnly: true } },
    { name: 'error', label: 'Zašto', type: 'textarea', admin: { readOnly: true } },
    { name: 'times', label: 'Broj pokušaja', type: 'number', admin: { readOnly: true } },
    {
      name: 'resolvedAt',
      label: 'Rešeno',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', description: 'Upišite dan ako ste poruku poslali drugačije.' },
    },
  ],
};
