/**
 * The short pages made of blocks whose text stands in the middle, by their
 * Serbian address. The ones that code draws say so where they are drawn.
 *
 * Not here on purpose: the home pages and the services, whose text has a
 * picture beside it, and anything that is read from top to bottom.
 */
const CENTRED: readonly string[] = [
  '/kalkulatori',
  '/dokumenti',
  '/znanje',
  '/baza-znanja',
  '/programi',
  '/kontakt',
];

export const isCentred = (serbian: string): boolean => CENTRED.includes(serbian);
