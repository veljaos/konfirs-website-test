import type { CollectionSlug, Field } from 'payload';

/**
 * "Pretraga i veze", on every content type a reader can search.
 *
 * Three fields, and a panel that suggests what to put in them.
 *
 * `keywords` are the other words for what the text is about: the ones a
 * reader types and the text itself does not say. They are indexed just
 * below the title, so a page about zarada is found by somebody typing
 * plata without the word having to be forced into the prose.
 *
 * `questions` are the questions this text answers, written the way somebody
 * would ask them. They carry the most weight of all, because a question is
 * the whole of what a reader typed, and each one also becomes a question in
 * `pnpm search:eval`, so writing one here is writing a test.
 *
 * `related` is where an editor says which pages belong together. A chosen
 * one always wins; where nothing is chosen, the page offers the three
 * nearest by meaning, its own host first.
 *
 * The seed writes a first set into empty fields, once. After that nothing is
 * filled in automatically: the panel suggests, a person decides.
 */

/** Everything a reader can search, for the related-pages field. */
export const SEARCHABLE: CollectionSlug[] = [
  'posts',
  'knowledgeBase',
  'caseStudies',
  'glossary',
  'calculators',
  'documents',
  'code-lists',
  'courses',
  'lessons',
  'industries',
  'services',
  'programs',
  'pages',
];

export function searchFields(): Field {
  return {
    type: 'collapsible',
    label: 'Pretraga i veze',
    admin: {
      initCollapsed: true,
      description:
        'Čime se ovaj tekst nalazi i uz šta ide. Ništa se ne popunjava samo: panel predlaže, Vi birate.',
    },
    fields: [
      {
        name: 'keywords',
        label: 'Ključne reči',
        type: 'array',
        localized: true,
        labels: { singular: 'Ključna reč', plural: 'Ključne reči' },
        admin: {
          description:
            'Drugi nazivi za ono o čemu tekst govori: narodne reči, skraćenice, šifre obrazaca i česta pogrešna pisanja. Teže skoro koliko i naslov.',
          components: { RowLabel: '@/payload/components/row-label#TextRow' },
        },
        fields: [{ name: 'text', type: 'text', required: true }],
      },
      {
        name: 'questions',
        label: 'Pitanja na koja odgovara',
        type: 'array',
        localized: true,
        labels: { singular: 'Pitanje', plural: 'Pitanja' },
        admin: {
          description:
            'Kako bi neko stvarno pitao, cela rečenica. Nosi najveću težinu u pretrazi, a svako pitanje ulazi i u merenje pretrage kao provera da se ova strana nađe.',
          components: { RowLabel: '@/payload/components/row-label#TextRow' },
        },
        fields: [{ name: 'text', type: 'text', required: true }],
      },
      {
        name: 'related',
        label: 'Povezano',
        type: 'relationship',
        relationTo: SEARCHABLE,
        hasMany: true,
        admin: {
          description:
            'Strane koje idu uz ovu. Ono što ovde izaberete uvek ima prednost; ako ostane prazno, nudi se troje najbližih po smislu, sa ovog hosta prvo.',
        },
      },
      {
        name: 'searchHints',
        type: 'ui',
        label: 'Predlozi',
        admin: { components: { Field: '@/payload/components/search-hints#SearchHints' } },
      },
    ],
  };
}
