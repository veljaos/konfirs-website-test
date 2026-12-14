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
  ],
};
