import type { Block } from 'payload';
import { anchorField, assetField, ctaField } from './shared';

/**
 * The top of a home page: the moving gradient in a skewed band, and the
 * question the visitor came with answered in the heading. One label, one
 * display heading, one lead, two buttons and one line of reassurance.
 */
export const HeroBandBlock: Block = {
  slug: 'heroBand',
  labels: { singular: 'Uvodna traka', plural: 'Uvodne trake' },
  fields: [
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'Piše se kao rečenica, u boji naglaska. Ne velikim slovima.' },
    },
    {
      name: 'heading',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'Jedna rečenica koja odgovara na ono zbog čega je posetilac došao.' },
    },
    { name: 'lead', type: 'textarea', localized: true },
    ctaField('primaryCta', 'Glavno dugme'),
    ctaField('secondaryCta', 'Drugo dugme'),
    {
      name: 'reassurance',
      type: 'textarea',
      localized: true,
      admin: { description: 'Jedan red ispod dugmadi: koliko traje i šta sledi.' },
    },
    ...assetField('asset', 'Slika desno'),
    {
      // The home page's composition is three layers and a drawn line, not one
      // picture, so it cannot come out of the picture library. The two layers
      // are fields of their own, with the delivered files as the default, so
      // either can be replaced without touching code.
      name: 'composition',
      type: 'select',
      defaultValue: 'none',
      label: 'Sastav umesto jedne slike',
      options: [
        { label: 'Bez sastava, samo slika desno', value: 'none' },
        { label: 'Bruto bilans sa karticom iz Liro Business Apps', value: 'balance' },
        { label: 'Lekcija, provera i sertifikat', value: 'lesson' },
      ],
      admin: {
        description: 'Sastav se crta u kodu: tabela, kartica, zelena linija i kvačica.',
      },
    },
    {
      name: 'compositionSheet',
      type: 'upload',
      relationTo: 'media',
      label: 'Sloj 1: tabela',
      admin: {
        description:
          'Prazno znači isporučeni crtež bruto bilansa. Zamenite ga samo ako je nacrtan novi.',
        condition: (_, siblings: Partial<{ composition: string }>) =>
          siblings.composition === 'balance',
      },
    },
    {
      name: 'compositionCard',
      type: 'upload',
      relationTo: 'media',
      label: 'Sloj 2: kartica',
      admin: {
        description: 'Prazno znači isporučeni snimak ekrana EKRAN-W01.',
        condition: (_, siblings: Partial<{ composition: string }>) =>
          siblings.composition === 'balance',
      },
    },
    {
      name: 'compositionAlt',
      type: 'text',
      localized: true,
      label: 'Opis sastava za čitače ekrana',
      admin: {
        condition: (_, siblings: Partial<{ composition: string }>) =>
          siblings.composition === 'balance',
      },
    },
    anchorField,
  ],
};
