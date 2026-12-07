import Script from 'next/script';

/**
 * The aggregate counter.
 *
 * Umami is self-hosted and cookieless: it counts a visit without storing
 * anything on the reader's machine and without an identifier that follows
 * them between sites, which is why there is no cookie banner on this site to
 * click away. The script loads only when both variables are set, so a
 * deployment that has no analytics server has no analytics script either,
 * rather than a 404 in every page.
 *
 * Two paths are left out on purpose. The members' area carries a reader's
 * own pro forma number in the address, and the preview carries unpublished
 * copy; neither belongs in a page-view table, however aggregate the rest of
 * it is.
 */
const PRIVATE = ['/nalog', '/preview'];

export interface AnalyticsScript {
  src: string;
  id: string;
}

/** What to load on this path, or nothing. Exported so it can be tested. */
export function analyticsScript(path: string): AnalyticsScript | null {
  const src = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim();
  const id = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();
  if (!src || !id) return null;
  if (PRIVATE.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return null;
  return { src, id };
}

export function Analytics({ path }: { path: string }) {
  const script = analyticsScript(path);
  if (!script) return null;

  const { src, id } = script;

  return (
    <Script
      src={src}
      data-website-id={id}
      data-do-not-track="true"
      data-exclude-search="true"
      strategy="afterInteractive"
      defer
    />
  );
}
