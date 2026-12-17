import type { Field } from 'payload';

/**
 * Every section takes its copy from the document, never from the component.
 * These helpers keep the block definitions short and the field names the same
 * everywhere, so the renderer map stays mechanical.
 */

/** The variant select. One section, two or three shapes, chosen by an editor. */
export function variantField(
  options: { label: string; value: string }[],
  defaultValue?: string,
): Field {
  return {
    name: 'variant',
    type: 'select',
    required: true,
    defaultValue: defaultValue ?? options[0]?.value,
    options,
    admin: { description: 'Oblik ovog odeljka. Tekst je u svakom isti.' },
  };
}

/** A call to action: a label and where it goes. */
export function ctaField(name: string, label: string, required = false): Field {
  return {
    name,
    type: 'group',
    label,
    fields: [
      { name: 'label', type: 'text', localized: true, required },
      {
        name: 'href',
        type: 'text',
        required,
        admin: { description: 'Putanja kao /upitnik, ili cela adresa za drugi sajt.' },
      },
    ],
  };
}

export function headingFields(
  options: { heading?: boolean; intro?: boolean; eyebrow?: boolean } = {},
): Field[] {
  const fields: Field[] = [];
  if (options.eyebrow !== false) {
    fields.push({
      name: 'eyebrow',
      type: 'text',
      localized: true,
      admin: { description: 'Kratak red iznad naslova. Ostavite prazno ako ništa ne dodaje.' },
    });
  }
  if (options.heading !== false) {
    fields.push({ name: 'heading', type: 'text', localized: true, required: true });
  }
  if (options.intro !== false) {
    fields.push({ name: 'intro', type: 'textarea', localized: true });
  }
  return fields;
}

/**
 * A picture: chosen from the library, or named by its code in the manifest.
 *
 * It used to be the code alone, typed in. The codes are what the design
 * package calls its files, which is right for a drawing that came from the
 * designer, and wrong for everything else: an editor who wants to put a
 * picture on a page should choose it, see it, and give it its alt text,
 * rather than remember that EKRAN-W04 is the one with the invoice in it.
 *
 * So the picker comes first and the code is folded away under "Napredno".
 * Both are read: a chosen picture wins, and the code is the fallback, so
 * every page built before this still draws what it drew.
 */
export function assetField(name = 'asset', label = 'Slika'): Field[] {
  return [
    {
      name: `${name}Media`,
      type: 'upload',
      relationTo: 'media',
      label,
      admin: {
        description:
          'Izaberite sliku iz biblioteke ili otpremite novu. Opis slike za čitače ekrana se upisuje uz samu sliku, u biblioteci.',
      },
    },
    {
      type: 'collapsible',
      label: 'Napredno: slika iz spiska priloga',
      admin: { initCollapsed: true },
      fields: [
        {
          name,
          type: 'text',
          label: 'Oznaka priloga',
          admin: {
            description:
              'Oznaka iz spiska priloga, na primer EKRAN-W01 ili LINIJA-W01. Koristi se samo kada gore nije izabrana slika. Prazno znači bez slike.',
          },
        },
      ],
    },
  ];
}

/** Anchor, so a link can point at one section of a long page. */
export const anchorField: Field = {
  name: 'anchor',
  type: 'text',
  admin: {
    position: 'sidebar',
    description: 'Oznaka, ako želite da veza vodi pravo na ovaj odeljak.',
  },
};

export const spacingField: Field = {
  name: 'spacing',
  type: 'select',
  defaultValue: 'normal',
  options: [
    { label: 'Normal', value: 'normal' },
    { label: 'Tight', value: 'tight' },
    { label: 'Loose', value: 'loose' },
  ],
  admin: { position: 'sidebar' },
};
