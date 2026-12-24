import { CLOSED_HEADER, indexable } from '@/lib/seo/indexable';
import type { CollectionConfig } from 'payload';
import { anyone, editorOrAdmin } from '../access';
import { MEDIA_DIR } from '../upload-dirs';

/** Public images. Sizes are generated once, on upload, in AVIF and WebP. */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Slika ili fajl', plural: 'Slike i fajlovi' },
  admin: { group: 'Sadržaj', useAsTitle: 'alt' },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: editorOrAdmin },
  upload: {
    // Pictures come from under /api, where the proxy does not stand.
    modifyResponseHeaders: ({ headers }) => {
      if (!indexable()) headers.set(...CLOSED_HEADER);
      return headers;
    },
    staticDir: MEDIA_DIR,
    focalPoint: true,
    mimeTypes: ['image/*'],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      {
        name: 'thumb',
        width: 320,
        height: undefined,
        formatOptions: { format: 'webp', options: { quality: 78 } },
      },
      {
        name: 'card',
        width: 640,
        height: undefined,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'wide',
        width: 1280,
        height: undefined,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'avifCard',
        width: 640,
        height: undefined,
        formatOptions: { format: 'avif', options: { quality: 55 } },
      },
      {
        name: 'avifWide',
        width: 1280,
        height: undefined,
        formatOptions: { format: 'avif', options: { quality: 55 } },
      },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      required: true,
      admin: { description: 'Šta je na slici, za čitaoca koji je ne vidi.' },
    },
    { name: 'credit', type: 'text' },
    {
      // Only a picture with words in it needs these. Where they are empty,
      // the picture itself is shown in all three versions of the site.
      name: 'cyrillicVersion',
      type: 'upload',
      relationTo: 'media',
      label: 'Slika za ćirilicu',
      admin: {
        description:
          'Samo ako na slici ima teksta. Ista slika, iste veličine, sa tekstom na ćirilici. Prazno znači da se prikazuje ova slika.',
      },
    },
    {
      name: 'englishVersion',
      type: 'upload',
      relationTo: 'media',
      label: 'Slika za engleski',
      admin: {
        description:
          'Samo ako na slici ima teksta. Ista slika, iste veličine, sa tekstom na engleskom. Prazno znači da se prikazuje ova slika.',
      },
    },
  ],
};
