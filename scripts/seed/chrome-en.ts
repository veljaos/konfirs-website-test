import type { Payload } from 'payload';
import { seedGlobalLocale } from './helpers';

/**
 * The frame of every page, in English.
 *
 * The navigation, the footer and the button in the corner are not written in
 * the code: they are rows in Admin → Settings, one set per host, and a row
 * holds one value per language. Serbian was filled from the start; English
 * was not, so an English reader got English prose inside Serbian furniture.
 *
 * These are a translator's first draft, marked as such in the report, and
 * they are written only where nothing has been written yet. A word Veljko
 * changes in the admin stays changed.
 *
 * Only the words are here. The addresses are the Serbian ones, because the
 * routes are the same page in another language, and a link that invented an
 * English path would lead nowhere.
 */

interface Link {
  label: string;
  href: string;
}

interface SiteChrome {
  site: string;
  tagline: string;
  nav: Link[];
  footerColumns: { heading: string; links: Link[] }[];
  note: string;
  primaryCta: string;
}

export const ENGLISH_CHROME: SiteChrome[] = [
  {
    site: 'www',
    tagline: 'Accounting and administration, with an application alongside the service',
    nav: [
      { label: 'Accounting', href: '/racunovodstvo' },
      { label: 'Administration', href: '/administracija' },
      { label: 'Consulting', href: '/konsalting' },
      { label: 'Knowledge', href: '/znanje' },
    ],
    footerColumns: [
      {
        heading: 'Services',
        links: [
          { label: 'Accounting', href: '/racunovodstvo' },
          { label: 'For sole traders', href: '/za-preduzetnike' },
          { label: 'Administration', href: '/administracija' },
          { label: 'Starting a company', href: '/osnivanje-firme' },
          { label: 'Closing a company', href: '/likvidacija' },
          { label: 'For foreigners', href: '/poslovanje-u-srbiji-za-strance' },
          { label: 'Consulting', href: '/konsalting' },
          { label: 'Moving to us', href: '/prelazak' },
          { label: 'Handing over a practice', href: '/predaja-kancelarije' },
          { label: 'Working together', href: '/saradnja' },
          { label: 'Prices of additional services', href: '/cenovnik' },
        ],
      },
      {
        heading: 'Knowledge',
        links: [
          { label: 'Blog', href: '/blog' },
          { label: 'Calculators', href: '/kalkulatori' },
          { label: 'Documents', href: '/dokumenti' },
          { label: 'Deadline calendar', href: '/kalendar-rokova' },
          { label: 'Middle exchange rate', href: '/srednji-kurs' },
          { label: 'Code lists', href: '/sifarnici' },
          { label: 'Programs', href: '/programi' },
          { label: 'Knowledge base', href: '/baza-znanja' },
        ],
      },
    ],
    note: 'We answer in writing, to your email address, on working days within 24 hours.',
    primaryCta: 'Fill in the questionnaire',
  },
  {
    site: 'liro',
    tagline: 'Business applications that work with your accountant',
    nav: [
      { label: 'Modules', href: '/moduli' },
      { label: 'Prices', href: '/cenovnik' },
      { label: 'For accountants', href: '/za-knjigovodje' },
      { label: 'Documentation', href: '/dokumentacija' },
    ],
    footerColumns: [
      {
        heading: 'Product',
        links: [
          { label: 'Modules', href: '/moduli' },
          { label: 'Prices', href: '/cenovnik' },
          { label: 'Import from Excel', href: '/uvoz-iz-excela' },
          { label: 'Documentation', href: '/dokumentacija' },
          { label: 'Changelog', href: '/changelog' },
        ],
      },
      {
        heading: 'For accountants',
        links: [
          { label: 'Partner programme', href: '/za-knjigovodje' },
          { label: 'Your client is yours', href: '/za-knjigovodje/vas-klijent-je-vas' },
          { label: 'Find an accountant', href: '/nadji-knjigovodju' },
          { label: 'Apply as a partner', href: '/partner' },
        ],
      },
    ],
    note: 'Support goes in writing, by email. We answer on a working day, within 24 hours.',
    primaryCta: 'Try the demo',
  },
  {
    site: 'intelligence',
    tagline: 'Operational research and statistics for business decisions',
    nav: [
      { label: 'Finance director', href: '/finansijski-direktor' },
      { label: 'Methods', href: '/metode' },
      { label: 'How we work', href: '/kako-radimo' },
      { label: 'Studies', href: '/studije' },
      { label: 'Price', href: '/cena' },
    ],
    footerColumns: [
      {
        heading: 'Services',
        links: [
          { label: 'Finance director', href: '/finansijski-direktor' },
          { label: 'One question', href: '/jedno-pitanje' },
          { label: 'Methods', href: '/metode' },
          { label: 'How we work', href: '/kako-radimo' },
          { label: 'Price', href: '/cena' },
        ],
      },
      {
        heading: 'Reading',
        links: [
          { label: 'Case studies', href: '/studije' },
          { label: 'Question archive', href: '/arhiva-pitanja' },
          { label: 'Blog', href: '/blog' },
        ],
      },
      {
        heading: 'Konfirs',
        links: [
          { label: 'Accounting', href: 'https://konfirs.com/racunovodstvo' },
          { label: 'Konfirs Insights', href: 'https://insights.konfirs.com' },
        ],
      },
    ],
    note: 'A question is asked in writing, together with the figures. That is what gives the answer a basis.',
    primaryCta: 'Ask one question',
  },
  {
    site: 'insights',
    tagline: 'Reports an owner understands',
    nav: [
      { label: 'Sample reports', href: '/primeri-izvestaja' },
      { label: 'Glossary', href: '/recnik' },
      { label: 'Price', href: '/cenovnik' },
    ],
    footerColumns: [
      {
        heading: 'The service',
        links: [
          { label: 'Trial report', href: '/probni-izvestaj' },
          { label: 'Sample reports', href: '/primeri-izvestaja' },
        ],
      },
      {
        heading: 'So that we understand each other',
        links: [
          { label: 'How to read a balance sheet', href: '/kako-citati-bilans' },
          { label: 'Glossary', href: '/recnik' },
        ],
      },
    ],
    note: 'Send the trial balance and you get the report, in writing, within 48 hours.',
    primaryCta: 'Trial report',
  },
  {
    site: 'akademija',
    tagline: 'Courses for owners and for accountants',
    nav: [
      { label: 'Trainings', href: '/kursevi' },
      { label: 'Check a document', href: '/provera' },
      { label: 'Blog', href: '/blog' },
    ],
    footerColumns: [
      {
        heading: 'Akademija',
        links: [
          { label: 'Trainings', href: '/kursevi' },
          { label: 'Check a document', href: '/provera' },
          { label: 'Questions and answers', href: '/#pitanja' },
          { label: 'My trainings', href: '/nalog/obuke' },
          { label: 'Tell me when it starts', href: '/#prijava' },
          { label: 'Withdrawing from a purchase', href: '/odustanak' },
        ],
      },
      {
        heading: 'Konfirs',
        links: [
          { label: 'Accounting', href: 'https://konfirs.com' },
          { label: 'Liro Business Apps', href: 'https://liro.konfirs.com' },
        ],
      },
    ],
    note: 'Signing up and everything after it goes in writing, by email.',
    primaryCta: 'Tell me when it starts',
  },
];

/** True when somebody has already written the English frame. */
function written(current: Record<string, unknown>): boolean {
  const sites = current.sites;
  if (!Array.isArray(sites) || sites.length === 0) return false;
  return sites.some((row) => {
    const site = row as { tagline?: unknown; nav?: unknown };
    const nav = Array.isArray(site.nav) ? site.nav : [];
    const labelled = nav.some((item) => Boolean((item as { label?: string }).label));
    return Boolean(site.tagline) || labelled;
  });
}

type Row = Record<string, unknown>;

/** The English word for each address of one host. */
export const englishWords = (english: SiteChrome): Map<string, string> =>
  new Map(
    [...english.nav, ...english.footerColumns.flatMap((column) => column.links)].map((link) => [
      link.href,
      link.label,
    ]),
  );

/**
 * The English words laid over the rows that are already there.
 *
 * This is the whole difficulty of translating an array in Payload. The rows
 * are shared between languages and the text inside them is not, so a row is
 * matched by its id. Send a fresh array and the rows are replaced: the new
 * rows have new ids, the old ids carried the Serbian words, and the Serbian
 * disappears. So every row goes back exactly as it came, id and all, with
 * only the words swapped.
 */
function withEnglish(sites: Row[]): Row[] {
  return sites.map((row) => {
    const key = String(row.site ?? '');
    const english = ENGLISH_CHROME.find((entry) => entry.site === key);
    if (!english) return row;

    const nav = Array.isArray(row.nav) ? (row.nav as Row[]) : [];
    const columns = Array.isArray(row.footerColumns) ? (row.footerColumns as Row[]) : [];

    // Matched by address. Matching by position put "Moving to us" on the
    // link for foreigners the day a row was added above it. A row the draft
    // does not name keeps the Serbian word rather than losing it.
    const words = englishWords(english);
    return {
      ...row,
      tagline: english.tagline,
      nav: nav.map((item) => ({ ...item, label: words.get(String(item.href)) ?? item.label })),
      footerColumns: columns.map((column, index) => {
        const source = english.footerColumns[index];
        const links = Array.isArray(column.links) ? (column.links as Row[]) : [];
        return {
          ...column,
          heading: source?.heading ?? column.heading,
          links: links.map((link) => ({
            ...link,
            label: words.get(String(link.href)) ?? link.label,
          })),
        };
      }),
      contact: { ...(row.contact as Row | undefined), note: english.note },
      primaryCta: { ...(row.primaryCta as Row | undefined), label: english.primaryCta },
    };
  });
}

export async function seedEnglishChrome(payload: Payload): Promise<void> {
  // Read the rows as they stand, so that their ids come with them.
  const current = (await payload.findGlobal({
    slug: 'siteSettings' as never,
    depth: 0,
    overrideAccess: true,
  })) as { sites?: Row[] };
  const sites = Array.isArray(current.sites) ? current.sites : [];
  if (sites.length === 0) return;

  await seedGlobalLocale(payload, 'siteSettings', 'en', { sites: withEnglish(sites) }, written);
}
