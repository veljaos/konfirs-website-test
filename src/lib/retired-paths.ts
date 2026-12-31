/**
 * Addresses that no longer exist, and where they went.
 *
 * A page that is deleted with nothing in its place answers 404 to everybody
 * who linked to it, and to everybody who finds it in a search engine months
 * later. These answer with a permanent redirect instead.
 *
 * It is a table in code rather than rows in the database on purpose: it has
 * to work on a database nobody has migrated, and on a fresh one that was
 * never seeded with the deleted pages at all.
 *
 * The key is the path as it was, without the language prefix; the value is
 * the path it goes to, which the proxy prefixes with the reader's language.
 */
export const RETIRED_PATHS: Record<string, string> = {
  // Veljko's decision in round seven: the independence test stops being an
  // article explaining nine criteria and becomes the checklist that answers
  // them. The post, the Baza znanja entry and the question all go to it.
  '/blog/test-samostalnosti-sta-gledati-pre-potpisa': '/kalkulatori/test-samostalnosti',
  '/baza-znanja/test-samostalnosti-u-praksi': '/kalkulatori/test-samostalnosti',
  // Round 7b: accountants do not call their clients a portfolio. The page
  // is the same page, under the name the trade uses.
  '/predaja-portfelja': '/predaja-kancelarije',
  // Round 7c: the page is named after what the law calls it.
  '/pravno/privatnost': '/pravno/obrada-podataka-o-licnosti',
  // Round 7c: the IT page becomes a service page of its own.
  '/knjigovodstvo-za/it-i-programiranje': '/racunovodstvo-za-it',
  // Round 13: Konfirs has programs of its own and recommends nobody else's.
  '/open-source': '/programi',
};

/** Where a retired address goes, or null when the address is not retired. */
export function retiredTo(pathname: string): string | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return RETIRED_PATHS[clean] ?? null;
}
