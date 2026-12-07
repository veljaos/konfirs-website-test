import type { SiteKey } from '@/lib/site';

/**
 * The colours the share image is drawn with.
 *
 * An ImageResponse is rendered outside the browser, so it cannot read
 * tokens.css: these values are the same hexes as the `--accent-*` tokens, and
 * the test beside this file fails if the two drift apart. That is the whole
 * reason the duplication is tolerable.
 */
export const OG_INK = '#101211';
export const OG_PAPER = '#ffffff';
export const OG_MUTED = '#5c6360';

export const OG_ACCENTS = {
  green: '#1f5a48',
  liro: '#1d4ed8',
} as const;

export function ogAccent(site: SiteKey): string {
  return site === 'liro' ? OG_ACCENTS.liro : OG_ACCENTS.green;
}
