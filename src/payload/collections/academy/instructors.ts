import type { CollectionConfig } from 'payload';
import { adminFieldOnly, anyone, editorOrAdmin } from '../../access';
import { slugField } from '../../fields/common';

/**
 * Who teaches a training.
 *
 * Not the same thing as an author. An author signs a text and carries a
 * licence number, which is what makes an expert article an expert article.
 * A predavač is the person a learner will be listening to, and what a
 * learner wants to know is who they are and what they do.
 *
 * The photograph is optional and stays empty: the standing rule is that no
 * photograph of Konfirs's people goes on the site unless Veljko uploads one
 * himself.
 */
export const Instructors: CollectionConfig = {
  slug: 'instructors',
  labels: { singular: 'Predavač', plural: 'Predavači' },
  admin: { group: 'Ljudi', useAsTitle: 'name', defaultColumns: ['name', 'title'] },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    {
      name: 'user',
      label: 'Nalog',
      type: 'relationship',
      relationTo: 'users',
      unique: true,
      admin: {
        description:
          'Nalog sa kojim se predavač prijavljuje. Sa njim, i sa ulogom urednika, vidi snimke ispita sa svojih obuka i pitanja svojih polaznika. Tuđe ne vidi.',
      },
      access: { read: adminFieldOnly, update: adminFieldOnly, create: adminFieldOnly },
    },
    {
      name: 'title',
      label: 'Zvanje',
      type: 'text',
      localized: true,
      admin: { description: 'Čime se bavi. „Ovlašćeni računovođa”.' },
    },
    {
      name: 'bio',
      label: 'Biografija',
      type: 'textarea',
      localized: true,
      admin: {
        description:
          'Dve rečenice, ne više: stoji ispod naslova obuke. Dok je u njoj [PLACEHOLDER], posetilac je ne vidi.',
      },
    },
    {
      name: 'photo',
      label: 'Fotografija',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Nije obavezno i podrazumevano je prazno. Fotografija ide na sajt samo ako je Vi postavite.',
      },
    },
  ],
};
