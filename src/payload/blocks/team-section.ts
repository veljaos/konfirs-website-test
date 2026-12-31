import type { Block } from 'payload';
import { anchorField, headingFields, spacingField } from './shared';

/**
 * The people, with their faces.
 *
 * The standing rule was that no photograph of a member of staff appeared
 * anywhere on these sites. Veljko lifted it in round 7c: a photograph shows
 * where he uploads one. Until then the card draws the person's initials,
 * which is a placeholder and reads as one. Never a stock photograph of
 * somebody who does not work here, and never a generated face.
 *
 * Each card also carries "Šta znači ovo zvanje?", because "ovlašćeni
 * računovođa" is a licence with a membership number behind it and most
 * readers have no way of knowing that. The number itself is not typed here:
 * it is on the person under "Autori", once, and every card and every
 * signature reads it from there.
 */
export const TeamSectionBlock: Block = {
  slug: 'teamSection',
  labels: { singular: 'Tim', plural: 'Tim' },
  fields: [
    ...headingFields(),
    {
      name: 'people',
      label: 'Ljudi',
      type: 'array',
      admin: {
        description: 'Jedna kartica po osobi. Redosled ovde je redosled na strani.',
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      fields: [
        {
          name: 'name',
          label: 'Ime i prezime',
          type: 'text',
          required: true,
          admin: {
            description:
              'Isto kao u „Ljudi → Autori”. Odatle se uzima članski broj i stoji ispod zvanja.',
          },
        },
        {
          name: 'role',
          label: 'Zvanje',
          type: 'text',
          localized: true,
          admin: { description: 'Na primer: ovlašćeni računovođa, poslovni konsultant.' },
        },
        {
          name: 'photo',
          label: 'Fotografija',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description:
              'Prazno: kartica crta inicijale. Nikada fotografija sa interneta i nikada lice koje je napravio program.',
          },
        },
        {
          name: 'bio',
          label: 'O osobi',
          type: 'textarea',
          localized: true,
          admin: {
            description:
              'Prazno: uzima se tekst iz „Ljudi → Autori”, da na svakom mestu piše isto. Upišite samo ako ovde treba drugačije.',
          },
        },
        {
          name: 'titleMeans',
          label: 'Šta znači ovo zvanje',
          type: 'textarea',
          localized: true,
          admin: {
            description: 'Objašnjenje zvanja običnim rečima. Stoji sklopljeno, otvara se na klik.',
          },
        },
      ],
    },
    spacingField,
    anchorField,
  ],
};
