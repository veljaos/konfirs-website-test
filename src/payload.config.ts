import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import sharp from 'sharp';
import { srLatin } from '@/payload/i18n/serbian';
import { withUnreadTools } from './payload/unread-tools';
import { labelCollection, labelGlobal } from '@/payload/i18n/field-labels';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n/locales';
import { resendAdapter } from '@/lib/email/adapter';
import { collections } from '@/payload/collections';
import { globals } from '@/payload/globals';
import { jobs, shouldRun } from '@/payload/jobs';
import { resumeEncoding } from '@/lib/academy/video/encode';
import { rememberUndelivered } from '@/lib/todo/undelivered';
import { warmSearchIndex } from '@/lib/search/warm';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL,
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Konfirs',
    },
    // Dates as they are written in Serbia, and seconds left off: an editor
    // reads 14.12.2026. 18:42, not 12/14/2026 6:42 PM.
    dateFormat: 'dd.MM.yyyy. HH:mm',
    // "Objavite kasnije" is a time in Belgrade, wherever the editor sits.
    timezones: {
      defaultTimezone: 'Europe/Belgrade',
      supportedTimezones: [{ label: 'Beograd', value: 'Europe/Belgrade' }],
    },
    // No gravatar: the admin would otherwise send a hash of each editor's
    // e-mail address to a third party, and draw a broken image wherever that
    // host is blocked.
    avatar: 'default',
    components: {
      // Each view names itself in the browser tab. Without this the tab
      // read "Payload · Konfirs" on every one of them, and a person with
      // three of them open could not tell which was which. The suffix is
      // added by Payload from admin.meta.titleSuffix.
      views: {
        prices: {
          Component: '@/payload/views/prices#default',
          meta: { title: 'Cene' },
          path: '/cene',
          exact: true,
        },
        connections: {
          Component: '@/payload/views/connections#default',
          meta: { title: 'Veze i ključevi' },
          path: '/veze',
          exact: true,
        },
        reports: {
          Component: '@/payload/views/reports#default',
          meta: { title: 'Izveštaji' },
          path: '/izvestaji',
          exact: true,
        },
        trainingReport: {
          Component: '@/payload/views/training-report#default',
          meta: { title: 'Izveštaj po obuci' },
          path: '/izvestaj-obuke',
          exact: true,
        },
        review: {
          Component: '@/payload/views/review#default',
          meta: { title: 'Pregled pokušaja' },
          path: '/pregled',
          exact: true,
        },
        queries: {
          Component: '@/payload/views/queries#default',
          meta: { title: 'Šta ljudi traže' },
          path: '/sta-ljudi-traze',
          exact: true,
        },
        sef: {
          Component: '@/payload/views/sef#default',
          meta: { title: 'Čeka slanje na SEF' },
          path: '/sef',
          exact: true,
        },
        signers: {
          Component: '@/payload/views/signers#default',
          meta: { title: 'Dozvoljeni potpisnici' },
          path: '/potpisnici',
          exact: true,
        },
        signing: {
          Component: '@/payload/views/signing#default',
          meta: { title: 'Za potpis' },
          path: '/za-potpis',
          exact: true,
        },
        statement: {
          Component: '@/payload/views/statement#default',
          meta: { title: 'Izvod' },
          path: '/izvod',
          exact: true,
        },
        values: {
          Component: '@/payload/views/values#default',
          meta: { title: 'Vrednosti po godinama' },
          path: '/vrednosti',
          exact: true,
        },
      },
      beforeDashboard: [
        '@/payload/components/todo#Todo',
        '@/payload/components/index-state#IndexState',
        '@/payload/components/unread-count#UnreadCount',
        '@/payload/components/english-count#EnglishCount',
      ],
      afterNavLinks: [
        '@/payload/views/prices-link#PricesLink',
        '@/payload/views/connections-link#ConnectionsLink',
        '@/payload/views/reports-link#ReportsLink',
        '@/payload/views/training-report-link#TrainingReportLink',
        '@/payload/views/review-link#ReviewLink',
        '@/payload/views/queries-link#QueriesLink',
        '@/payload/views/sef-link#SefLink',
        '@/payload/views/signing-link#SigningLink',
        '@/payload/views/signers-link#SignersLink',
        '@/payload/views/statement-link#StatementLink',
        '@/payload/views/values-link#ValuesLink',
      ],
    },
  },
  // Every field gets its Serbian name here rather than in thirty files, so
  // that a word is decided once and a new field cannot quietly stay English.
  collections: collections.map((one) => withUnreadTools(labelCollection(one))),
  globals: globals.map(labelGlobal),
  jobs,
  // The admin in Serbian. Payload has no Serbian pack of its own, so ours is
  // in src/payload/i18n/serbian.ts, with English behind it for anything not
  // translated yet.
  i18n: {
    // Serbian only. With English among the supported languages, a browser
    // that asks for English in its headers is given English, which is how
    // the admin came up in two languages at once.
    supportedLanguages: { 'rs-latin': srLatin },
    fallbackLanguage: 'rs-latin',
  },

  editor: lexicalEditor(),
  /**
   * The search is brought level with the content on the way up.
   *
   * Every save does that for its own page. What a save does not see is a
   * migration that wrote past Payload, or a restored database, and a server
   * starts after both. In the background, because the site must come up
   * either way.
   */
  onInit: (payload) => {
    rememberUndelivered(payload);
    void warmSearchIndex(payload);
    if (shouldRun()) void resumeEncoding(payload);
  },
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
  /*
   * How large a file the admin accepts. Twenty-five megabytes is right for
   * a picture or a PDF, and far too small for an installer: a Windows build
   * of a desktop program is routinely two hundred. The limit is read from
   * the environment so a server that serves /programi can raise it without
   * a deployment, and it defaults to 512 MB, which is what round seven
   * asked for.
   */
  upload: { limits: { fileSize: uploadLimitBytes() } },
});

/** The upload limit in bytes, from UPLOAD_LIMIT_MB, default 512. */
function uploadLimitBytes(): number {
  const asked = Number(process.env.UPLOAD_LIMIT_MB);
  const megabytes = Number.isFinite(asked) && asked > 0 ? asked : 512;
  return Math.round(megabytes) * 1024 * 1024;
}
