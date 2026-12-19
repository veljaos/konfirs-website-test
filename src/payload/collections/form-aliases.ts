import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';

/**
 * Form codes, and every way they are written.
 *
 * A code is matched letter for letter: `lib/search/serbian.ts` refuses to
 * correct one, because PPP-PD and PP-PD are not a typo apart, they are two
 * different strings for the same form and a corrected code finds the wrong
 * answer confidently. So the tolerance is explicit instead of guessed:
 * Veljko writes the code, the ways people type it, and the page that
 * answers it. Matching ignores upper case, spaces and hyphens, so PPPD,
 * PP-PD and "ppp pd" are one thing.
 *
 * Nothing here invents a correction. A code that is not on the list is
 * searched as typed.
 */
export const FormAliases: CollectionConfig = {
  slug: 'formAliases',
  labels: { singular: 'Obrazac', plural: 'Obrasci i nazivi' },
  admin: {
    group: 'Pretraga',
    useAsTitle: 'code',
    defaultColumns: ['code', 'aliases', 'path', 'site'],
    description:
      'Šifre obrazaca i nazivi pod kojima se traže. Velika slova, razmaci i crtice se ne gledaju, pa su „PPPD”, „PP-PD” i „ppp pd” isto. Važi odmah posle čuvanja.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    {
      name: 'code',
      label: 'Šifra obrasca',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'Kako obrazac zvanično piše, na primer PPP-PD.' },
    },
    {
      name: 'aliases',
      label: 'Kako se još piše',
      type: 'textarea',
      admin: {
        description:
          'Jedna po redu, ili razdvojene zarezom. Na primer: PPPD, PPD, PP PD. Ovde idu i česta pogrešna pisanja.',
      },
    },
    {
      name: 'path',
      label: 'Adresa strane',
      type: 'text',
      admin: {
        description:
          'Strana koja odgovara na ovaj obrazac, na primer /recnik/ppp-pd. Dok je prazno, pretraga samo traži po rečima, bez zakucanog odgovora.',
      },
    },
    {
      name: 'site',
      label: 'Sajt',
      type: 'text',
      defaultValue: 'insights',
      admin: { description: 'Na kom hostu se ta strana čita.' },
    },
    {
      name: 'title',
      label: 'Naslov',
      type: 'text',
      admin: { description: 'Kako se zove u rezultatima. Prazno znači da se uzima šifra.' },
    },
  ],
};
