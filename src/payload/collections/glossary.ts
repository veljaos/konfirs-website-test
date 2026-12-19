import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload';
import { editorForTheirSites, publishedOrStaff } from '../access';
import { placeholderField, seoField, siteField, slugField } from '../fields/common';
import { uniqueSlugPerSiteAndLocale } from '../hooks/unique-slug';
import { dropFromIndex, indexOnChange } from '../hooks/search-index';
import { searchFields } from '../fields/search';

/**
 * A new term starts as a draft, whoever makes it.
 *
 * Veljko's rule from round 7c: a term goes live when he publishes it, not
 * when somebody saves it. Editing a published term is untouched, so this
 * refuses nothing a second time.
 */
export const newTermIsADraft: CollectionBeforeValidateHook = ({ data, operation, req }) => {
  if (operation !== 'create') return data;
  const row = data as Record<string, unknown> | undefined;
  if (!row) return data;
  // The seed is not somebody making a term in the admin: it writes the ones
  // Veljko has already read as published and the ones he has not as drafts,
  // and it says which is which.
  if ((req.context as { seed?: unknown } | undefined)?.seed === true) return data;
  return { ...row, _status: 'draft' };
};

/**
 * Rule 7 of the acceptance list: no jargon without one sentence of plain
 * explanation. `oneLiner` is that sentence, and it is what a tooltip shows.
 */
export const Glossary: CollectionConfig = {
  slug: 'glossary',
  labels: { singular: 'Pojam', plural: 'Rečnik' },
  admin: { group: 'Sadržaj', useAsTitle: 'term', defaultColumns: ['term', 'site', '_status'] },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: editorForTheirSites,
    update: editorForTheirSites,
    delete: editorForTheirSites,
  },
  hooks: {
    beforeValidate: [uniqueSlugPerSiteAndLocale('glossary'), newTermIsADraft],
    afterChange: [indexOnChange],
    afterDelete: [dropFromIndex],
  },
  fields: [
    siteField({ defaultValue: 'insights' }),
    { name: 'term', type: 'text', localized: true, required: true },
    slugField('term'),
    placeholderField(),
    {
      name: 'oneLiner',
      type: 'textarea',
      localized: true,
      required: true,
      admin: {
        description: 'Jedna rečenica, bez stručnih reči u njoj. To je ono što se vidi u oblačiću.',
      },
    },
    {
      name: 'definition',
      type: 'textarea',
      localized: true,
      required: true,
      validate: definitionLength,
      admin: {
        description:
          'Dve do četiri rečenice, običnim rečima, za vlasnika firme a ne za računovođu. Ovo je ono što se čita odmah ispod naslova. Duži tekst ide u „Dodatni tekst” ispod.',
      },
    },
    {
      name: 'alsoCalled',
      type: 'array',
      localized: true,
      labels: { singular: 'Naziv', plural: 'Kako se još kaže' },
      admin: {
        description:
          'Svaki drugi naziv pod kojim se pojam traži: narodni naziv, skraćenica, šifra obrasca, i česta pogrešna pisanja. Ulazi u ključne reči, pa se pojam nalazi i kada se ukuca ovako.',
      },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      name: 'appearsIn',
      type: 'array',
      localized: true,
      labels: { singular: 'Mesto', plural: 'Gde se pojavljuje' },
      admin: {
        description:
          'Obrasci, izveštaji i rokovi u kojima se pojam sreće. Ako postoji strana koja to objašnjava, dodajte i vezu.',
      },
      fields: [
        { name: 'what', type: 'text', required: true },
        { name: 'href', type: 'text' },
      ],
    },
    {
      name: 'hasDeadline',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Štiklirajte ako uz pojam ide rok. Na dnu pojma se tada pojavljuje veza ka Kalendaru rokova.',
      },
    },
    { name: 'relatedTerms', type: 'relationship', relationTo: 'glossary', hasMany: true },
    {
      name: 'calculators',
      label: 'Kalkulatori',
      type: 'relationship',
      relationTo: 'calculators',
      hasMany: true,
      admin: {
        description: 'Kalkulator koji radi ono što pojam objašnjava. Stoji na dnu pojma, kao veza.',
      },
    },
    {
      name: 'posts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      admin: {
        description: 'Tekstovi koji pojam razrađuju. Stoje na dnu pojma, kao veze.',
      },
    },
    {
      name: 'validFrom',
      type: 'date',
      localized: false,
      admin: {
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy.' },
        description:
          'Popunite samo ako pojam zavisi od pravila koje se menja. Dan, ne trenutak: čita se kao kalendarski dan po vremenu u Srbiji.',
      },
    },
    {
      name: 'legalBasis',
      type: 'text',
      localized: true,
      admin: {
        description:
          'Propis na kome pojam stoji. Ako tačan član nije poznat, napišite ga uopšteno: „u skladu sa zakonom kojim se uređuje računovodstvo”.',
      },
    },
    {
      name: 'body',
      type: 'richText',
      localized: true,
      admin: { description: 'Sve preko definicije: primeri, izuzeci, duže objašnjenje.' },
    },
    seoField(),
    searchFields(),
  ],
};

/**
 * A definition is two to four sentences.
 *
 * One sentence is the `oneLiner` and already stands above it; an essay
 * belongs in the body. The count ignores a full stop that follows a digit,
 * so a date written 31.12. in the middle of a sentence is not read as the
 * end of one.
 */
function definitionLength(value: unknown): true | string {
  if (typeof value !== 'string' || value.trim() === '') return true;
  const sentences = value
    .split(/(?<![0-9])[.!?]+(?:\s+|$)/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (sentences.length < 2) {
    return 'Definicija ima dve do četiri rečenice. Ovde je samo jedna: dopišite još bar jednu, ili ovu rečenicu ostavite kao onu u oblačiću.';
  }
  if (sentences.length > 4) {
    return `Definicija ima dve do četiri rečenice, a ovde ih je ${String(sentences.length)}. Ostatak prebacite u „Dodatni tekst” ispod.`;
  }
  return true;
}
