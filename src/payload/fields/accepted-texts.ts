import type { Field } from 'payload';
import { dayOnlyField } from './day';

/**
 * Which versions of the legal texts somebody accepted, written down when
 * they did. The version itself never changes, so a link to it is the proof.
 */
export const acceptedTextsField = (options: { description?: string } = {}): Field => ({
  name: 'acceptedTexts',
  label: 'Prihvaćeni pravni tekstovi',
  labels: { singular: 'Tekst', plural: 'Tekstovi' },
  type: 'array',
  admin: {
    readOnly: true,
    initCollapsed: true,
    description:
      options.description ?? 'Koja verzija je važila kada je prihvaćena. Upisuje se sama.',
    condition: (_data, siblingData) =>
      Array.isArray((siblingData as { acceptedTexts?: unknown } | undefined)?.acceptedTexts) &&
      (siblingData as { acceptedTexts: unknown[] }).acceptedTexts.length > 0,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'document', label: 'Dokument', type: 'text' },
        dayOnlyField({ name: 'validFrom', label: 'Verzija od' }),
        {
          name: 'version',
          label: 'Verzija',
          type: 'relationship',
          relationTo: 'legalTexts',
        },
        {
          name: 'at',
          label: 'Prihvaćeno',
          type: 'date',
          admin: {
            date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy. HH:mm' },
          },
        },
      ],
    },
  ],
});
