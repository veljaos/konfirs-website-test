import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';

/**
 * The words that mean the same thing.
 *
 * A reader says "plata", the law says "zarada". A reader says "knjigovođa",
 * the title says "računovođa". Without a list like this the search is a
 * vocabulary test, and the person who fails it is the one who needed the
 * answer most.
 *
 * Veljko edits it, and the search picks it up without a deploy: before every
 * query the server asks whether this list changed.
 */
export const SearchSynonyms: CollectionConfig = {
  slug: 'searchSynonyms',
  labels: { singular: 'Sinonim u pretrazi', plural: 'Sinonimi u pretrazi' },
  admin: {
    group: 'Pretraga',
    useAsTitle: 'term',
    defaultColumns: ['term', 'synonyms', 'both'],
    description:
      'Reči koje znače isto. Kad neko traži jednu, pretraga nalazi i ostale. Važi odmah posle čuvanja, bez objavljivanja sajta.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    {
      name: 'term',
      label: 'Reč',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'Ono što posetilac otkuca, na primer „plata”.' },
    },
    {
      name: 'synonyms',
      label: 'Znači isto što i',
      type: 'textarea',
      required: true,
      admin: {
        description:
          'Jedna po redu, ili razdvojene zarezom. Na primer: zarada, zarade. Može i izraz od više reči.',
      },
    },
    {
      name: 'both',
      label: 'Važi u oba smera',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Uključeno: ko traži „zarada” nalazi i „plata”. Isključeno: samo prvi smer, što odgovara skraćenici.',
      },
    },
  ],
};

/**
 * A query somebody typed, and what the search did with it.
 *
 * Nothing here says who typed it: no address, no account, no browser. What
 * is kept is the question, how many answers it found, and whether anybody
 * opened one. That is enough to see what people are looking for and not
 * finding, which is the only reason to keep any of it, and a job deletes a
 * row after the retention period in the settings.
 */
export const SearchQueries: CollectionConfig = {
  slug: 'searchQueries',
  labels: { singular: 'Pretraga', plural: 'Šta ljudi traže' },
  admin: {
    group: 'Pretraga',
    useAsTitle: 'query',
    defaultColumns: ['query', 'results', 'noAnswer', 'clickedPath', 'site', 'createdAt'],
    description:
      'Upiti bez ijednog podatka o tome ko ih je otkucao. Čuvaju se dok ne isteknu, pa se brišu.',
  },
  access: {
    read: editorOrAdmin,
    // Written by the search page itself, through server code.
    create: () => false,
    update: () => false,
    delete: editorOrAdmin,
  },
  fields: [
    { name: 'query', label: 'Upit', type: 'text', required: true, index: true },
    {
      name: 'normalized',
      label: 'Upit, sveden',
      type: 'text',
      index: true,
      admin: {
        readOnly: true,
        description: 'Bez velikih slova, bez kvačica, oba pisma svedena na latinicu.',
      },
    },
    { name: 'results', label: 'Broj rezultata', type: 'number', required: true, index: true },
    {
      name: 'noAnswer',
      label: 'Nemamo tekst baš o tome',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        readOnly: true,
        description:
          'Nijedna strana ne odgovara na dovoljno od onoga što je pitano, pa je posetilac to i pročitao. Ovo je spisak tekstova koje treba napisati.',
      },
    },
    { name: 'site', label: 'Sajt', type: 'text' },
    { name: 'locale', label: 'Jezik', type: 'text' },
    {
      name: 'clickedPath',
      label: 'Šta je otvoreno',
      type: 'text',
      admin: { description: 'Prazno znači da niko nije otvorio nijedan rezultat.' },
    },
    { name: 'clickedPosition', label: 'Na kom mestu', type: 'number' },
    { name: 'clickedKind', label: 'Koje vrste', type: 'text' },
  ],
  timestamps: true,
};

/**
 * A page Veljko has decided is the answer to a question.
 *
 * Some questions have one right answer that ranking will never find on its
 * own, because the page does not use the words people type. A pin says so
 * outright, and it works the moment it is saved.
 */
export const SearchPins: CollectionConfig = {
  slug: 'searchPins',
  labels: { singular: 'Zakucan rezultat', plural: 'Zakucani rezultati' },
  admin: {
    group: 'Pretraga',
    useAsTitle: 'query',
    defaultColumns: ['query', 'path', 'site'],
    description:
      'Za upit koji ima jedan tačan odgovor. Ta strana ide na prvo mesto, bez obzira na to kako je rangirana.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  fields: [
    {
      name: 'query',
      label: 'Upit',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'Poredi se sveden: velika slova i kvačice ne menjaju ništa.' },
    },
    {
      name: 'path',
      label: 'Adresa strane',
      type: 'text',
      required: true,
      admin: { description: 'Na primer /baza-znanja/prag-za-pdv.' },
    },
    { name: 'title', label: 'Naslov', type: 'text', required: true },
    { name: 'excerpt', label: 'Jedan red objašnjenja', type: 'textarea' },
    {
      name: 'site',
      label: 'Sajt',
      type: 'text',
      defaultValue: 'www',
      admin: { description: 'Na kom hostu se ta strana čita.' },
    },
  ],
};
