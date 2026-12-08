import type { Block } from 'payload';
import { anchorField, assetField } from './shared';

/**
 * One module of Liro Business Apps: a label, a heading, a short paragraph, a
 * few ticked lines, and the screen beside them. The screen changes sides
 * down the page so the eye keeps moving.
 */
export const ModuleSectionBlock: Block = {
  slug: 'moduleSection',
  labels: { singular: 'Module', plural: 'Modules' },
  fields: [
    { name: 'label', type: 'text', localized: true },
    { name: 'heading', type: 'textarea', localized: true, required: true },
    { name: 'lead', type: 'textarea', localized: true },
    {
      name: 'badge',
      type: 'text',
      localized: true,
      admin: { description: 'A short word beside the heading, for example "uskoro".' },
    },
    {
      name: 'bullets',
      type: 'array',
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
    },
    assetField('asset', 'Main screen'),
    assetField('secondAsset', 'A second screen, if the module has one'),
    assetField('thirdAsset', 'A third screen, if the module has one'),
    {
      name: 'side',
      type: 'select',
      defaultValue: 'right',
      options: [
        { label: 'Screen on the right', value: 'right' },
        { label: 'Screen on the left', value: 'left' },
      ],
    },
    anchorField,
  ],
};
