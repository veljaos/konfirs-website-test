import type { Block } from 'payload';
import { anchorField, assetField, headingFields } from './shared';

/**
 * Who keeps the books. A photograph of people working, never presented as
 * the Konfirs team, and the names and licences in text beside it. There are
 * no portraits of staff anywhere on these sites, by decision.
 */
export const PeopleSectionBlock: Block = {
  slug: 'peopleSection',
  labels: { singular: 'People', plural: 'People' },
  fields: [
    ...headingFields(),
    ...assetField('asset', 'Fotografija'),
    {
      name: 'people',
      type: 'array',
      admin: {
        components: { RowLabel: '@/payload/components/row-label#CardRow' },
      },
      fields: [
        { name: 'key', type: 'text', required: true },
        { name: 'name', type: 'text', localized: true, required: true },
        { name: 'role', type: 'text', localized: true },
        {
          name: 'note',
          type: 'textarea',
          localized: true,
          admin: { description: 'Jedna ili dve rečenice: školovanje i ono što ga kvalifikuje.' },
        },
      ],
    },
    anchorField,
  ],
};
