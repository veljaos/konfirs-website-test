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
    admin: { description: 'The shape of this section. The copy is the same in each.' },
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
        admin: { description: 'A path such as /upitnik, or a full address for another host.' },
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
      admin: { description: 'A short line above the heading. Leave empty if it adds nothing.' },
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
 * A picture, by its code in the manifest. The codes are what the design
 * package calls its files, so an editor picking EKRAN-W04 gets the file the
 * designer meant, and a code whose file has not arrived gets a frame of the
 * right size instead of a hole.
 */
export function assetField(name = 'asset', label = 'Picture'): Field {
  return {
    name,
    type: 'text',
    label,
    admin: {
      description:
        'A code from the asset manifest, for example EKRAN-W01 or LINIJA-W01. Leave empty for no picture.',
    },
  };
}

/** Anchor, so a link can point at one section of a long page. */
export const anchorField: Field = {
  name: 'anchor',
  type: 'text',
  admin: {
    position: 'sidebar',
    description: 'Optional id, so a link can point straight at this section.',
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
