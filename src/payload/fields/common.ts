import type { CollectionConfig, Field } from 'payload';
import { SITE_KEYS, SITES } from '@/lib/site';
import type { ACCESS_LEVELS } from '@/lib/access';
import { slugify } from '@/lib/slug';

export { slugify };

/** The site a document belongs to. Every collection with public pages has one. */
export function siteField(options: { required?: boolean; defaultValue?: string } = {}): Field {
  return {
    name: 'site',
    type: 'select',
    required: options.required ?? true,
    defaultValue: options.defaultValue ?? 'www',
    index: true,
    options: SITE_KEYS.map((key) => ({ label: SITES[key].name, value: key })),
    admin: {
      position: 'sidebar',
      description: 'Kom sajtu ovaj zapis pripada.',
    },
  };
}

/**
 * A slug, localized because a page has its own address per language, indexed
 * because every public route looks a document up by it. Uniqueness is checked
 * per site and locale in a hook, which a plain unique index cannot express.
 */
export function slugField(from = 'title'): Field {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    localized: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Poslednji deo adrese. Mala slova, reči spojene crticama.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value);
          const source = (data as Record<string, unknown> | undefined)?.[from];
          return typeof source === 'string' ? slugify(source) : value;
        },
      ],
    },
  };
}

/** Per-page search engine fields. Defaults come from the document itself. */
export function seoField(): Field {
  return {
    name: 'seo',
    type: 'group',
    label: 'Pretraživači',
    admin: {
      description:
        'Naslov i opis za Google i druge pretraživače. Ako ostanu prazni, šalju se naslov i opis sa te strane.',
    },
    fields: [
      {
        name: 'title',
        type: 'text',
        localized: true,
        maxLength: 70,
        admin: {
          description:
            'Do 60 znakova, zajedno sa imenom sajta na kraju. Prvo ono što čovek kuca, pa mesto, pa ime. Umesto {godina} upisuje se godina iz podataka.',
        },
      },
      {
        name: 'description',
        type: 'textarea',
        localized: true,
        maxLength: 180,
        admin: { description: 'Od 120 do 155 znakova. Šta strana daje, bez hvalisanja.' },
      },
      {
        name: 'preview',
        type: 'ui',
        admin: {
          components: { Field: '@/payload/components/google-preview#GooglePreview' },
        },
      },
      {
        name: 'noindex',
        type: 'checkbox',
        defaultValue: false,
        label: 'Ne nudi ovu stranu pretraživačima',
      },
      {
        name: 'ogImage',
        label: 'Slika za deljenje',
        type: 'upload',
        relationTo: 'media',
        admin: {
          description:
            'Slika uz link kada ga neko podeli. Prazno, uzima se naslovna slika, a ako nje nema, crta se sama.',
        },
      },
    ],
  };
}

/** Which readers may see a thing. The levels live in lib/access. */
export function accessField(defaultValue: (typeof ACCESS_LEVELS)[number] = 'public'): Field {
  return {
    name: 'access',
    label: 'Ko može da pristupi',
    type: 'select',
    required: true,
    defaultValue,
    index: true,
    options: [
      { label: 'Otvoreno svima', value: 'public' },
      { label: 'Traži nalog', value: 'email' },
      { label: 'Traži pretplatu', value: 'subscription' },
    ],
    admin: { position: 'sidebar' },
  };
}

/**
 * Validity, shown to the reader as "Važi za 2027.". Anything that quotes a
 * rate or an amount carries it, so a reader is never left guessing whether a
 * number is this year's.
 */
export function validityFields(): Field {
  return {
    type: 'row',
    fields: [
      {
        name: 'validFrom',
        type: 'date',
        admin: {
          date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy.' },
          width: '50%',
        },
      },
      {
        name: 'validUntil',
        type: 'date',
        admin: {
          date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy.' },
          width: '50%',
        },
      },
    ],
  };
}

/** A line that marks seeded copy so it can be found and replaced. */
export function placeholderField(): Field {
  return {
    name: 'placeholderNote',
    type: 'text',
    label: 'Tekst još nije pročitan',
    admin: {
      position: 'sidebar',
      components: { Cell: '@/payload/components/placeholder-cell#PlaceholderCell' },
      // Shown only while it is filled. An empty field with a long warning
      // under it stood on every page, including the ones that were finished
      // long ago, which taught everybody to ignore it.
      condition: (_data, siblingData) =>
        typeof (siblingData as { placeholderNote?: unknown } | undefined)?.placeholderNote ===
          'string' &&
        String((siblingData as { placeholderNote?: unknown }).placeholderNote).trim() !== '',
      description:
        'Obrišite ovu napomenu kada pročitate tekst, ili ga na listi označite i izaberite „Pročitano”. Objavljena strana se vidi i nalazi i dok napomena stoji. Nacrt dokumenta i nacrt primera iz prakse mogu da se objave tek kada je nema.',
    },
  };
}

/** Fields every public collection shares, in the order an editor reads them. */
export function publicDefaults(options: { slugFrom?: string } = {}): Field[] {
  return [siteField(), slugField(options.slugFrom), placeholderField()];
}

/** Add `site` and `slug` to a collection's admin list columns. */
export function listColumns(...extra: string[]): CollectionConfig['admin'] {
  return { defaultColumns: ['title', ...extra, 'site', 'updatedAt'], useAsTitle: 'title' };
}
