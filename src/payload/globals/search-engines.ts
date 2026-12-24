import { randomBytes } from 'node:crypto';
import type { GlobalConfig } from 'payload';
import { adminOnly, editorOrAdmin } from '../access';
import { logGlobalChanges } from '../hooks/settings-log';

const https = (value: unknown): true | string =>
  typeof value === 'string' && /^https:\/\/\S+\.\S+/.test(value)
    ? true
    : 'Cela adresa, počinje sa https://';

/** The code alone, also when somebody pastes the whole tag it came in. */
export function codeOf(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const inTag = /content=["']([^"']+)["']/.exec(value)?.[1];
  return (inTag ?? value).trim() || null;
}

/**
 * What the search engines are told about the firm as a whole, and how they
 * are told. What is said about one page is on that page.
 */
export const SearchEngines: GlobalConfig = {
  slug: 'searchEngines',
  label: 'Google i drugi pretraživači',
  admin: {
    group: 'Podešavanja',
    description:
      'Podaci koji važe za svih pet sajtova. Naslov i opis jedne strane menjaju se na toj strani, u delu „Pretraživači”.',
  },
  access: { read: editorOrAdmin, update: adminOnly },
  hooks: {
    beforeChange: [
      ({ data }) => ({
        ...data,
        googleCode: codeOf(data.googleCode),
        bingCode: codeOf(data.bingCode),
        // Made once and kept: the services look for a file with this name.
        indexNowKey: data.indexNowKey || randomBytes(16).toString('hex'),
      }),
    ],
    afterChange: [logGlobalChanges('searchEngines')],
  },
  fields: [
    {
      name: 'profiles',
      type: 'array',
      label: 'Profili',
      labels: { singular: 'Profil', plural: 'Profili' },
      admin: {
        components: { RowLabel: '@/payload/components/row-label#LinkRow' },
        description:
          'Zvanične strane firme na drugim mestima, na primer LinkedIn. Google po njima zna da je to ista firma. Prazan spisak ne šalje ništa.',
      },
      fields: [{ name: 'url', type: 'text', label: 'Adresa', required: true, validate: https }],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'googleCode',
          type: 'text',
          admin: {
            width: '50%',
            description:
              'Samo ako domen nije potvrđen preko DNS zapisa. Može i cela oznaka koju Google ponudi.',
          },
        },
        {
          name: 'bingCode',
          type: 'text',
          admin: { width: '50%', description: 'Isto pravilo kao za Google.' },
        },
      ],
    },
    {
      name: 'indexNow',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Bing i još nekoliko pretraživača tada odmah dobiju adresu objavljene, izmenjene ili povučene strane. Google ovo ne koristi i čita mapu sajta. Uključite tek posle otvaranja sajta: dok je sajt zatvoren za pretraživače, ne šalje se ništa.',
      },
    },
    {
      name: 'indexNowKey',
      type: 'text',
      admin: { readOnly: true, description: 'Pravi se sam. Nije tajna: stoji i na sajtu.' },
    },
  ],
};
