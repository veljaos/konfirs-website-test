import type { CollectionConfig } from 'payload';
import { adminOnly, editorOrAdmin } from '../access';
import { siteField } from '../fields/common';

/**
 * Pitanja za pretragu: how a person would ask, and what should come back.
 *
 * The search is judged by whether it finds the right thing for a question
 * nobody wrote the article for. Forty such questions are in
 * `fixtures/search-eval.json`; this is where Veljko adds his own, as he
 * hears them, without a deploy. `pnpm search:eval` reads both.
 *
 * Nothing here reaches a visitor. It is a measuring instrument.
 */
export const SearchQuestions: CollectionConfig = {
  slug: 'searchQuestions',
  labels: { singular: 'Pitanje za pretragu', plural: 'Pitanja za pretragu' },
  admin: {
    group: 'Podešavanja',
    useAsTitle: 'ask',
    defaultColumns: ['ask', 'expect', 'site', 'updatedAt'],
    description:
      'Kako bi neko stvarno pitao, i koja strana na to odgovara. Služi za merenje pretrage, i ne prikazuje se nigde na sajtu.',
  },
  access: {
    read: editorOrAdmin,
    create: editorOrAdmin,
    update: editorOrAdmin,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'ask',
      type: 'textarea',
      required: true,
      label: 'Pitanje',
      admin: {
        description: 'Rečenica kakvu biste čuli, ne ključne reči.',
      },
    },
    {
      name: 'expect',
      type: 'text',
      required: true,
      label: 'Strana koja odgovara',
      admin: {
        description: 'Putanja, na primer /blog/kada-ulazim-u-pdv ili /kalkulatori/neto-bruto.',
      },
    },
    siteField(),
    {
      name: 'note',
      type: 'text',
      label: 'Napomena',
      admin: { description: 'Zašto je baš ta strana tačan odgovor, ako nije očigledno.' },
    },
  ],
};
