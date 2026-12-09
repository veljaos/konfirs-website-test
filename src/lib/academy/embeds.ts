/**
 * The only hosts a lesson may embed.
 *
 * An embed runs somebody else's code inside a page a learner trusts, so the
 * list is short, explicit, and the same list the field validation and the
 * renderer both read. Adding a host is a line here and a deploy, which is the
 * point: it is a decision, not a paste into a text field.
 */
export const EMBED_HOSTS = [
  'konfirs.com',
  'liro.konfirs.com',
  'akademija.konfirs.com',
  'insights.konfirs.com',
  'intelligence.konfirs.com',
  'docs.google.com',
  'drive.google.com',
  'youtube.com',
  'youtu.be',
  'vimeo.com',
  'player.vimeo.com',
  'codepen.io',
  'observablehq.com',
  'geogebra.org',
  'www.geogebra.org',
] as const;

export type EmbedHost = (typeof EMBED_HOSTS)[number];

/** The address if its host is allowed, otherwise null. */
export function allowedEmbed(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const bare = (EMBED_HOSTS as readonly string[]).includes(host);
    const exact = (EMBED_HOSTS as readonly string[]).includes(parsed.hostname.toLowerCase());
    return bare || exact ? parsed.toString() : null;
  } catch {
    return null;
  }
}
