import type { Payload, PayloadRequest } from 'payload';
import sr from '../../../messages/sr.json';
import en from '../../../messages/en.json';
import { serbianOnly } from '@/lib/i18n/serbian-only';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n/locales';
import { parseRules } from '@/lib/deadlines';
import { sitesServing, type CodeRoute } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';
import { yearOf, type SearchDocument } from './documents';
import { metadataFor, type PageMetadata } from './metadata';

/**
 * The pages that are code, not content.
 *
 * `buildDocuments` reads the collections, which is most of the site but not
 * all of it: the deadline calendar, the middle-rate page, the questionnaire,
 * the paušal chooser, the balance-sheet reader, the verification page, the
 * catalogue and the newsletter are routes with their words in the message
 * catalogues. Nothing was indexing them, so a reader searching "kalendar
 * rokova" found everything except the calendar.
 *
 * Their words come from the same catalogues the pages render, so a title
 * changed there changes here on the next reindex, and the two cannot drift.
 */
interface RouteEntry {
  route: CodeRoute;
  /** Where the page is read. A route's index page, unless it says otherwise. */
  path?: string;
  /** The message namespace, and the keys that hold the title and the lead. */
  namespace: string;
  titleKey?: string;
  leadKey?: string;
  kind: string;
  /** Extra words a reader would type that the page itself does not say. */
  keywords?: string[];
}

export const ROUTE_PAGES: RouteEntry[] = [
  {
    route: 'kalendar-rokova',
    namespace: 'deadlines',
    kind: 'rok',
    keywords: ['rokovi', 'poreski kalendar', 'kada se predaje', 'do kada', 'praznici'],
  },
  {
    route: 'srednji-kurs',
    namespace: 'rates',
    kind: 'alat',
    keywords: ['kursna lista', 'srednji kurs', 'kurs evra', 'nbs kurs', 'devizni kurs'],
  },
  {
    route: 'upitnik',
    namespace: 'intake',
    kind: 'alat',
    keywords: ['ponuda', 'upitnik', 'cena knjigovodstva', 'kontakt', 'javite se'],
  },
  {
    route: 'pausal-ili-doo',
    namespace: 'chooser',
    kind: 'alat',
    keywords: ['paušal ili doo', 'šta da otvorim', 'preduzetnik ili firma'],
  },
  {
    route: 'kako-citati-bilans',
    namespace: 'statements',
    kind: 'alat',
    keywords: ['bilans', 'aktiva pasiva', 'kako se čita bilans', 'finansijski izveštaj'],
  },
  {
    route: 'kursevi',
    namespace: 'courses',
    kind: 'obuka',
    keywords: ['obuke', 'seminari', 'katalog obuka', 'kada počinju obuke'],
  },
  {
    route: 'odustanak',
    namespace: 'withdrawal',
    kind: 'alat',
    keywords: ['odustanak', 'povraćaj novca', 'otkazivanje kupovine', 'pravo potrošača'],
  },
  {
    route: 'bilten',
    namespace: 'newsletter',
    kind: 'alat',
    keywords: ['bilten', 'prijava na bilten', 'newsletter', 'mejling lista'],
  },
  {
    route: 'provera',
    namespace: 'academy',
    titleKey: 'verifyTitle',
    leadKey: 'verifyLead',
    kind: 'alat',
    keywords: ['provera sertifikata', 'provera potvrde', 'da li je sertifikat pravi'],
  },
  {
    route: 'sifarnici',
    namespace: 'codeLists',
    kind: 'sifarnik',
    keywords: ['šifarnik', 'šifre', 'šifra delatnosti', 'šifra plaćanja'],
  },
  {
    route: 'recnik',
    namespace: 'glossary',
    kind: 'pojam',
    keywords: ['rečnik', 'šta znači', 'pojmovi'],
  },
  {
    route: 'programi',
    namespace: 'programs',
    kind: 'alat',
    keywords: ['preuzimanje', 'program', 'instalacija', 'download'],
  },
];

/**
 * Routes that are deliberately not in the index, and why.
 *
 * The test in `__tests__/route-coverage.test.ts` reads this: a route that
 * is neither indexed nor named here fails the build, so the next page added
 * in code cannot go missing from the search the way these did.
 */
export const NOT_INDEXED: Partial<Record<CodeRoute, string>> = {
  autori: 'A person is found through O nama, which names all three and links to each page.',
  nalog: 'A page about one reader. Nothing in it is anybody else’s answer.',
  pretraga: 'The search page itself.',
  kupovina: 'A step of a purchase, reachable only from a training.',
  mesto: 'Taking up a seat somebody bought, reached from an e-mail.',
  ispit: 'Sitting a test, reachable only by the person sitting it.',
  ponavljanje: 'Three questions after a training, reached from an e-mail by one person.',
  status: 'A machine-readable revocation list, fetched by a verifier.',
  blog: 'The index of a collection that is indexed post by post.',
  kalkulatori: 'The index of a collection that is indexed calculator by calculator.',
  dokumenti: 'The index of a collection that is indexed document by document.',
  'baza-znanja': 'The index of a collection that is indexed entry by entry.',
  studije: 'The index of a collection that is indexed study by study.',
  'knjigovodstvo-za': 'The index of a collection that is indexed trade by trade.',
};

const CATALOGUE: Record<Locale, Record<string, unknown>> = {
  sr: sr as Record<string, unknown>,
  en: en as Record<string, unknown>,
};

/** One finished index row, with the stems, codes and year worked out. */
function asDocument(
  row: Omit<SearchDocument, 'year' | 'questions' | 'keywords'>,
  words: PageMetadata | null = null,
): SearchDocument {
  return {
    ...row,
    questions: (words?.questions ?? []).join(' \u00b7 '),
    keywords: (words?.keywords ?? []).join(' \u00b7 '),
    year: yearOf(`${row.title} ${row.heading} ${row.excerpt}`),
  };
}

/** A dotted key out of a message catalogue, or an empty string. */
function message(locale: Locale, path: string): string {
  let at: unknown = CATALOGUE[locale];
  for (const part of path.split('.')) {
    if (!at || typeof at !== 'object') return '';
    at = (at as Record<string, unknown>)[part];
  }
  return typeof at === 'string' ? at : '';
}

/**
 * One index row per route per host that serves it, in every language.
 *
 * The body is the title, the lead and the words a reader would type for it.
 * There is nothing else to index: the rest of such a page is a form, a
 * table or a calendar drawn from data that is indexed on its own.
 */
export function routeDocuments(
  options: { sites?: SiteKey[]; locales?: Locale[] } = {},
): SearchDocument[] {
  const locales = options.locales ?? [...LOCALES];
  const out: SearchDocument[] = [];

  for (const entry of ROUTE_PAGES) {
    const hosts = sitesServing(entry.route).filter(
      (site) => !options.sites || options.sites.includes(site),
    );
    for (const site of hosts) {
      for (const locale of locales) {
        const title = message(locale, `${entry.namespace}.${entry.titleKey ?? 'title'}`);
        if (!title) continue;
        const lead = message(locale, `${entry.namespace}.${entry.leadKey ?? 'lead'}`);
        const path = entry.path ?? `/${entry.route}`;
        if (locale !== DEFAULT_LOCALE && serbianOnly(site, path)) continue;

        out.push(
          asDocument(
            {
              id: `route_${entry.route}_${site}_${locale}`,
              page: `route_${entry.route}_${site}_${locale}`,
              collection: 'routes',
              kind: entry.kind,
              site,
              locale,
              title,
              heading: '',
              excerpt: lead,
              body: [lead, ...(locale === 'sr' ? (entry.keywords ?? []) : [])].join(' '),
              path,
              access: 'public',
              updatedAt: new Date(0).toISOString(),
            },
            // A page that is code has no fields in the admin, so its words
            // are read from the same file the seed fills the others from.
            locale === 'sr' ? metadataFor(site, path) : null,
          ),
        );
      }
    }
  }

  return out;
}

/**
 * Every deadline as a row of its own.
 *
 * "Kada se predaje PPP-PD" is a question about one deadline, and a single
 * row for the whole calendar answers it only by luck. Each rule becomes its
 * own passage, pointing at the calendar, with the form name and the
 * authority in it so a code finds the deadline it belongs to.
 */
export async function deadlineDocuments(
  payload: Payload,
  options: { sites?: SiteKey[]; locales?: Locale[]; req?: PayloadRequest } = {},
): Promise<SearchDocument[]> {
  const locales = options.locales ?? [...LOCALES];
  const hosts = sitesServing('kalendar-rokova').filter(
    (site) => !options.sites || options.sites.includes(site),
  );
  if (!hosts.length) return [];

  const out: SearchDocument[] = [];
  for (const locale of locales) {
    const global = await payload
      .findGlobal({
        slug: 'deadlines',
        locale,
        depth: 0,
        overrideAccess: true,
        ...(options.req ? { req: options.req } : {}),
      })
      .catch(() => null);
    const rules = parseRules((global as { items?: unknown } | null)?.items);

    rules.forEach((rule, index) => {
      const words = [
        rule.description ?? '',
        rule.formName ?? '',
        rule.authority ?? '',
        message(locale, 'deadlines.title'),
      ]
        .filter(Boolean)
        .join(' ');

      for (const site of hosts) {
        out.push(
          asDocument({
            id: `deadline_${String(index)}_${site}_${locale}`,
            page: `deadline_${String(index)}_${site}_${locale}`,
            collection: 'deadlines',
            kind: 'rok',
            site,
            locale,
            title: rule.title,
            heading: message(locale, 'deadlines.title'),
            excerpt: rule.description ?? '',
            body: words,
            path: '/kalendar-rokova',
            access: 'public',
            updatedAt: new Date(0).toISOString(),
          }),
        );
      }
    });
  }

  return out;
}
