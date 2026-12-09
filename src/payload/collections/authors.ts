import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';
import { adminFieldOnly } from '../access';
import { slugField } from '../fields/common';

/**
 * Real people, with their licence and one human sentence. Rule 5 of the
 * acceptance list: every expert article shows who wrote it and what they are
 * licensed to do.
 */
export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: { group: 'People', useAsTitle: 'name', defaultColumns: ['name', 'title'] },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    {
      name: 'title',
      type: 'text',
      localized: true,
      admin: { description: 'What they do here. "Vlasnik i ovlašćeni računovođa".' },
    },
    {
      name: 'answerTitle',
      type: 'text',
      localized: true,
      admin: {
        description:
          'The title this person signs an answer with, when it is not the same as the one above. An expert text is signed by the licensed accountant, an answer to a business question by the consultant. Nothing is printed from the licences under an answer.',
      },
    },
    {
      name: 'licenses',
      type: 'array',
      labels: { singular: 'Licence', plural: 'Licences' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'number', type: 'text' },
        { name: 'issuer', type: 'text' },
      ],
    },
    {
      name: 'bio',
      type: 'textarea',
      localized: true,
      admin: { description: 'One or two sentences a person would actually say out loud.' },
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'linkedin', type: 'text' },
    {
      name: 'email',
      type: 'email',
      access: { read: adminFieldOnly },
      admin: { description: 'Never rendered on the site.' },
    },
  ],
};
