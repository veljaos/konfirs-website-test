import type { GlobalConfig } from 'payload';
import { LOCKED_MESSAGE } from '@/lib/documents/limit';
import { editorOrAdmin } from '../access';
import { logGlobalChanges } from '../hooks/settings-log';

/**
 * How many documents a visitor may make before they pay, and the one line
 * at the foot of what they make.
 *
 * Veljko's idea: three in thirty days, and after them the form says how to
 * get more. The numbers are here rather than in code so he
 * can change his mind without a deploy, and so "free" can be nothing at all
 * for a while without anybody editing anything.
 *
 * What counts as the same visitor is a device key in a cookie, the address
 * their request came from, and their account when they have one. None of
 * the three is reliable on its own, and the note under the field says so:
 * a whole office shares one address, a mobile network shares one between
 * thousands, and a cookie is cleared by anybody who wants to clear it. The
 * three together are what makes the limit a speed bump rather than a door.
 */
export const DocumentSettings: GlobalConfig = {
  slug: 'documentSettings',
  label: 'Dokumenti: besplatno pravljenje',
  admin: {
    group: 'Podešavanja',
    description:
      'Koliko dokumenata posetilac napravi besplatno, i šta otključava ostale. Odnosi se samo na dokumente koje sastavlja Liro Folio, ne i na one koji se preuzimaju gotovi.',
  },
  access: { read: () => true, update: editorOrAdmin },
  hooks: { afterChange: [logGlobalChanges('documentSettings')] },
  fields: [
    {
      name: 'freeWithoutAccount',
      label: 'Besplatno bez naloga',
      type: 'number',
      required: true,
      defaultValue: 3,
      min: 0,
      admin: {
        description:
          'Koliko dokumenata napravi neko ko nije prijavljen. Broji se po uređaju i po adresi sa koje dolazi.',
      },
    },
    {
      name: 'freeWithAccount',
      label: 'Besplatno uz besplatan nalog',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      admin: {
        description: 'Dodatno, za prijavljenog korisnika bez pretplate. Nula znači ništa dodatno.',
      },
    },
    {
      name: 'windowDays',
      label: 'Period u danima',
      type: 'number',
      required: true,
      defaultValue: 30,
      min: 1,
      admin: { description: 'Brojanje se resetuje posle ovoliko dana.' },
    },
    {
      name: 'lockedMessage',
      label: 'Šta piše kad je iskorišćeno',
      type: 'textarea',
      localized: true,
      required: true,
      defaultValue: LOCKED_MESSAGE,
      admin: { description: 'Rečenica koju posetilac vidi umesto forme.' },
    },
    {
      name: 'footerShow',
      label: 'Potpis Konfirsa u podnožju',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Jedan mali red u dnu dokumenta. Dokument pripada firmi koja ga pravi, pa u njemu nema ni našeg PIB-a ni matičnog broja, samo ovaj red. Isključite ga ako ne želite ni njega.',
      },
    },
    {
      name: 'footerLine',
      label: 'Tekst tog reda',
      type: 'text',
      required: true,
      defaultValue: 'Napravljeno na konfirs.com',
      admin: {
        condition: (data: Record<string, unknown>) => data.footerShow !== false,
        description: 'Kratko. Bez adresa, PIB-a i matičnog broja.',
      },
    },
  ],
};
