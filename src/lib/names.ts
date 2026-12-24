/**
 * What the things on this platform are called, and the shapes that are
 * wrong.
 *
 * Five products share one platform and one visitor. A product written two
 * ways reads as two products, so the names are written down once, here, and
 * a test (`src/lib/__tests__/names.test.ts`) reads every seeded string and
 * every line of both catalogues against them.
 *
 * Two rules make the list work in Serbian.
 *
 * 1. **A product name is never shortened.** It is "Liro Business Apps", not
 *    "Liro" and not "Liro Apps"; "Konfirs Insights", not "Insights".
 * 2. **A product name does not take a case ending.** Serbian would put the
 *    ending on the last word, and "u Liro Business Appsu" is not a thing.
 *    Where a sentence needs a case, a helper noun carries it: "u aplikaciji
 *    Liro Business Apps", "izveštaji iz Konfirs Insights". The one exception
 *    is `Konfirs` standing alone, which is a Serbian-shaped word and
 *    declines normally: Konfirsa, Konfirsu, Konfirsom.
 */

export const PRODUCT_NAMES = [
  'Konfirs',
  'Liro Business Apps',
  'Liro Folio',
  'Liro Bridge',
  'Konfirs Insights',
  'Konfirs Intelligence',
  'Konfirs Akademija',
] as const;

/**
 * The four parts of what Konfirs sells, as the navigation names them. The
 * service is Računovodstvo, never "knjigovodstvo": see WRONG_SHAPES.
 */
export const SERVICE_NAMES = ['Računovodstvo', 'Administracija', 'Konsalting', 'Znanje'] as const;

/**
 * The same two products as their repositories, packages, Docker services and
 * environment variables spell them. These are code, not copy: a visitor
 * reads "Liro Folio" and "Liro Bridge", and the lower-case hyphenated form
 * belongs nowhere a visitor can see it. They are listed here so Cyrillic
 * leaves them alone where they do appear, which is in technical pages and in
 * error messages.
 */
export const COMPONENT_NAMES = ['liro-folio', 'liro-bridge'] as const;

/**
 * Every shape a name must not take, with the reason, read by the test.
 *
 * `pattern` runs against one string of visible copy. `allow` lists the exact
 * strings that are the named exception, so an exception has to be written
 * down rather than argued about.
 */
export const WRONG_SHAPES: {
  pattern: RegExp;
  why: string;
  allow?: readonly string[];
}[] = [
  {
    pattern: /\bLiro\b(?!\s+(?:Business\s+Apps|Folio|Bridge))/,
    why: 'the product is "Liro Business Apps", never "Liro" on its own',
  },
  {
    // With any Serbian ending on it too: "iz liro-folia" was how the
    // lower-case name reached a page the first time.
    pattern: /\bliro-(?:folio|bridge|foli|bridg)[a-zšđčćž]*/,
    why: 'a visitor reads "Liro Folio" and "Liro Bridge"; the lower-case name is the repository, not the product',
    // An address is technical, like a repository or a package: a visitor
    // reads "Liro Bridge" on the page it leads to, and `/programi/liro-bridge`
    // in the address bar, which is where lower case with a hyphen belongs.
    allow: ['liro-bridge', 'liro-folio'],
  },
  {
    pattern: /\b(?:Liru|Lirom|Lira|Lirov[a-zšđčćž]*)\b/,
    why: 'the name takes no case ending: write "u Liro Business Apps" or "u aplikaciji Liro Business Apps"',
  },
  {
    pattern: /\bLiro\s+(?:Apps|Business\b(?!\s+Apps))/,
    why: 'the name is "Liro Business Apps", in full',
  },
  {
    pattern: /\bInsights(?:a|u|om)\b|\bIntelligence(?:a|u|om)\b/,
    why: 'a product name takes no case ending: write "iz Konfirs Insights"',
  },
  {
    pattern: /\bknjigovodstv[a-zšđčćž]*\s+(?:kod\s+)?Konfirs/i,
    why: "what Konfirs sells is Računovodstvo; knjigovodstvo is the reader's word for the trade",
  },
];

/**
 * Other people's product names that appear in our copy.
 *
 * They are here for one reason: Cyrillic. Serbian transliteration turns
 * every Latin letter into a Cyrillic one, and "PowerShell" came out
 * "ПоwерСхелл". A Serbian word gains nothing from staying Latin and a
 * foreign product name loses everything by being converted.
 */
export const FOREIGN_NAMES = [
  'Microsoft Dynamics 365 Business Central',
  // The name of the discipline Konfirs Intelligence sells, written the way
  // the field writes it.
  'Business Decision Intelligence',
  'Business Central',
  'PowerShell',
  'Power Query',
  'Power BI',
  'Windows',
  'Excel',
  'LinkedIn',
  'JavaScript',
  'Metabase',
  'WhatsApp',
  'Pantheon',
  'Minimax',
  'Outlook',
  'Google',
  'Apple',
  'SAP',
  // A program of ours, and a bank, as they write themselves.
  'kPDV',
  'Erste Bank',
] as const;

/**
 * Formats, protocols, header names and currency codes. The same reason: a
 * `last-modified` header spelled in Cyrillic is not a header any more.
 */
export const TECHNICAL_TOKENS = [
  'if-none-match',
  'last-modified',
  'e-mail',
  'IPS QR',
  'HTTPS',
  'XLSX',
  'HTTP',
  'JSON',
  'etag',
  'CSV',
  'XML',
  'PDF',
  'PNG',
  'JPG',
  'XLS',
  'RSS',
  'API',
  'URL',
  'ERP',
  'BOM',
  'QR',
] as const;

/**
 * The codes of the currencies. A code is read by a bank and typed into a
 * form, so it is one thing in both scripts: a calculator that printed RSD
 * under a heading that said РСД looked like two currencies.
 */
export const CURRENCY_CODES = [
  ...['RSD', 'EUR', 'USD', 'CHF', 'GBP', 'AUD', 'BAM', 'CAD', 'CNY', 'CZK'],
  ...['DKK', 'HUF', 'JPY', 'NOK', 'PLN', 'RUB', 'SEK', 'TRY'],
] as const;

/**
 * The firm as it is registered. The address under it is a sentence like any
 * other and follows the script of the page.
 */
const LEGAL_NAME = 'Konfirs d.o.o. Beograd';

/**
 * The plans of Liro Business Apps. Only written like this, with a capital:
 * "regular" and "pro" are also pieces of ordinary words, and "Pro forma" is
 * not a plan.
 */
export const PLAN_NAMES = [/Enterprise/, /Regular/, /Pro(?![ -]?forma)/] as const;

/**
 * The invented firms of the examples. The Cyrillic screens show them in
 * Latin, the way a firm writes its own name, so the pages do too.
 */
const DEMO_FIRMS: readonly string[] = ['Dunavik Solutions', 'Lipa Logistika'].flatMap((name) => [
  `${name} d.o.o.`,
  name,
]);

/**
 * Everything that must survive a Serbian page being switched to Cyrillic,
 * longest first.
 *
 * The order is not decoration. The transliterator hides these runs one after
 * another before converting what is left, so if `Liro` were hidden first,
 * `Liro Business Apps` would come out as `Liro Бусинесс Аппс`. Sorting by
 * length means the longest name always claims its text first.
 */
export const LATIN_IN_SERBIAN: readonly string[] = [
  ...PRODUCT_NAMES,
  ...COMPONENT_NAMES,
  ...FOREIGN_NAMES,
  ...TECHNICAL_TOKENS,
  ...CURRENCY_CODES,
  LEGAL_NAME,
  ...DEMO_FIRMS,
  // `СХА-256` is not what anybody looks for beside a file.
  'SHA-256',
  'Liro',
].sort((a, b) => b.length - a.length);
