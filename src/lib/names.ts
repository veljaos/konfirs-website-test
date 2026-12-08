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
  'Konfirs Insights',
  'Konfirs Intelligence',
  'Konfirs Akademija',
] as const;

/**
 * The four parts of what Konfirs sells, as the navigation names them. The
 * service is Računovodstvo, never "knjigovodstvo": see WRONG_SHAPES.
 */
export const SERVICE_NAMES = ['Računovodstvo', 'Administracija', 'Konsalting', 'Znanje'] as const;

/** Two pieces of Liro Business Apps, written in lower case, as their repositories are. */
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
    pattern: /\bLiro\b(?!\s+Business\s+Apps)/,
    why: 'the product is "Liro Business Apps", never "Liro" on its own',
    allow: [
      // The lower-case repository names, and the wordmark's own alt text,
      // which the lockup follows with "Business Apps".
      'liro-folio',
      'liro-bridge',
    ],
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
