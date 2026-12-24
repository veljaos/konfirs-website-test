/**
 * Whether the search engines may have the site at all.
 *
 * Off unless somebody writes the word `true`, on the server, on the day of
 * the launch. While it is off every answer says noindex in its header, and
 * robots.txt still lets a crawler in, because a header it may not come and
 * read is a header it does not know about.
 */
export function indexable(): boolean {
  return process.env.KONFIRS_INDEXABLE === 'true';
}

export const CLOSED_HEADER = ['X-Robots-Tag', 'noindex, nofollow'] as const;
