import type { GlobalConfig } from 'payload';
import { KIND_META, TODO_KINDS } from '@/lib/todo/kinds';
import { adminOnly, editorOrAdmin } from '../access';
import { logGlobalChanges } from '../hooks/settings-log';

/** Who is reminded, when, and of what. */
export const Todo: GlobalConfig = {
  slug: 'todo',
  label: 'Podsetnici',
  hooks: { afterChange: [logGlobalChanges('todo')] },
  admin: {
    group: 'Za uraditi',
    description:
      'Redovi u „Za uraditi” nastaju i nestaju sami, iz podataka. Ovde birate šta se prikazuje, šta stiže imejlom, kome i sa kojim rokom. Rezervna kopija se pravi na serveru komandom bash scripts/backup.sh, koju treba pokretati svake noći.',
  },
  access: { read: editorOrAdmin, update: adminOnly },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'address',
          label: 'Na koju adresu',
          type: 'email',
          required: true,
          defaultValue: 'office@konfirs.com',
          admin: {
            width: '50%',
            description: 'Red koji ste dali drugoj osobi stiže njoj, na adresu njenog naloga.',
          },
        },
        {
          name: 'time',
          label: 'Jutarnji imejl u',
          type: 'text',
          required: true,
          defaultValue: '08:00',
          validate: (value: unknown) =>
            /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value)) || 'Upišite vreme kao 08:00.',
          admin: { width: '25%', description: 'Radnim danom, i samo kada ima nečega.' },
        },
        {
          name: 'most',
          label: 'Najviše redova',
          type: 'number',
          required: true,
          min: 1,
          max: 50,
          defaultValue: 10,
          admin: { width: '25%', description: 'Ostali su na listi u adminu.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'morning',
          label: 'Šalji jutarnji imejl',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'atOnce',
          label: 'Javi odmah kada nešto kasni ili ne prolazi',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            width: '50%',
            description: 'Problem sa uplatom, imejl koji ne može da se pošalje i sve što kasni.',
          },
        },
      ],
    },
    {
      name: 'kinds',
      label: 'Šta sajt pamti umesto Vas',
      labels: { singular: 'Vrsta', plural: 'Vrste' },
      type: 'array',
      maxRows: TODO_KINDS.length,
      admin: {
        initCollapsed: true,
        description: 'Vrsta koje nema na ovom spisku radi po uobičajenom.',
        components: { RowLabel: '@/payload/components/todo-kind-row#TodoKindRow' },
      },
      validate: (value: unknown) => {
        const all = (Array.isArray(value) ? value : []).map(
          (one) => (one as { kind: string }).kind,
        );
        return new Set(all).size === all.length || 'Jedna vrsta stoji dva puta.';
      },
      fields: [
        {
          name: 'kind',
          label: 'Vrsta',
          type: 'select',
          required: true,
          options: TODO_KINDS.map((value) => ({ label: KIND_META[value].label, value })),
        },
        {
          type: 'row',
          fields: [
            {
              name: 'show',
              label: 'Na listi',
              type: 'checkbox',
              defaultValue: true,
              admin: { width: '25%' },
            },
            {
              name: 'mail',
              label: 'Imejlom',
              type: 'checkbox',
              defaultValue: true,
              admin: { width: '25%' },
            },
            {
              name: 'days',
              label: 'Rok, u danima',
              type: 'number',
              min: 0,
              max: 365,
              admin: {
                width: '50%',
                condition: (_data, row) =>
                  KIND_META[(row as { kind?: 'inquiry' }).kind ?? 'own']?.days !== null,
                description: 'Šta taj broj znači piše u naslovu reda.',
              },
            },
          ],
        },
        {
          name: 'to',
          label: 'Šalji nekom drugom',
          type: 'email',
          admin: { description: 'Prazno znači na adresu sa vrha.' },
        },
      ],
    },
  ],
};
