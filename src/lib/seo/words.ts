/**
 * The two lines a search engine shows, worked out in one place, so that the
 * head of the page, the preview in the admin and the tests agree.
 */
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 120;
export const DESCRIPTION_MAX = 155;

/** Where the year goes. The figures say which one it is, nobody types it. */
export const YEAR_MARK = '{godina}';

export function withYear(text: string, year: number | null | undefined): string {
  return (year ? text.replaceAll(YEAR_MARK, String(year)) : text.replaceAll(YEAR_MARK, ''))
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.·])/g, (_all, mark: string) => (mark === '·' ? ' ·' : mark))
    .trim();
}

/**
 * What was written for the search engines is used as it is, to the letter.
 * A page's own name gets the name of the site after it, once.
 */
export function headTitle(
  written: string | null | undefined,
  own: string,
  siteName: string,
  year?: number | null,
): string {
  if (written?.trim()) return withYear(written, year);
  const name = withYear(own, year);
  return name.includes(siteName) ? name : `${name} · ${siteName}`;
}

/** The year a dated text is about: the one it is valid in, if it says so. */
export function yearOf(row: Record<string, unknown>): number | null {
  for (const key of ['validFrom', 'validUntil']) {
    const value = row[key];
    if (typeof value !== 'string' || !value) continue;
    // Midnight in Belgrade is the day before in UTC, and 1 January is
    // exactly the date these fields hold.
    const year = Number(
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Belgrade', year: 'numeric' }).format(
        new Date(value),
      ),
    );
    if (Number.isFinite(year)) return year;
  }
  // "Važi za 2027." says it in words.
  const said = /\b20\d\d\b/.exec(typeof row.validityNote === 'string' ? row.validityNote : '');
  return said ? Number(said[0]) : null;
}
