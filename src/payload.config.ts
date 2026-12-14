import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import sharp from 'sharp';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n/locales';
import { resendAdapter } from '@/lib/email/adapter';
import { collections } from '@/payload/collections';
import { globals } from '@/payload/globals';
import { jobs } from '@/payload/jobs';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL,
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Konfirs',
    },
    // No gravatar: the admin would otherwise send a hash of each editor's
    // e-mail address to a third party, and draw a broken image wherever that
    // host is blocked.
    avatar: 'default',
    components: {
      views: {
        reports: {
          Component: '@/payload/views/reports#default',
          path: '/izvestaji',
          exact: true,
        },
        review: {
          Component: '@/payload/views/review#default',
          path: '/pregled',
          exact: true,
        },
        signing: {
          Component: '@/payload/views/signing#default',
          path: '/za-potpis',
          exact: true,
        },
        statement: {
          Component: '@/payload/views/statement#default',
          path: '/izvod',
          exact: true,
        },
      },
      afterNavLinks: [
        '@/payload/views/reports-link#ReportsLink',
        '@/payload/views/review-link#ReviewLink',
        '@/payload/views/signing-link#SigningLink',
        '@/payload/views/statement-link#StatementLink',
      ],
    },
  },
  collections,
  globals,
  jobs,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? '',
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI ?? '' },
    push: process.env.NODE_ENV !== 'production',
  }),
  email: resendAdapter,
  sharp,
  localization: {
    locales: LOCALES.map((code) => ({ code, label: code })),
    defaultLocale: DEFAULT_LOCALE,
    fallback: true,
  },
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  upload: { limits: { fileSize: 25 * 1024 * 1024 } },
});
